import tensorflow as tf
import numpy as np
from PIL import Image
import json
import os

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
IMG_SIZE = (224, 224)

_loaded_models = {}
_loaded_classes = {}

_crop_model = None
_crop_classes = None


# LOAD CROP CLASSIFIER
def load_crop_classifier():
    global _crop_model, _crop_classes

    if _crop_model is not None:
        return _crop_model, _crop_classes

    print("🌱 Loading crop classifier")

    _crop_model = tf.keras.models.load_model(
        os.path.join(MODEL_DIR, "crop_classifier_model.keras")
    )

    with open(os.path.join(MODEL_DIR, "crop_classifiers_classes.json")) as f:
        _crop_classes = json.load(f)

    return _crop_model, _crop_classes


def predict_crop(image_file):
    model, classes = load_crop_classifier()

    image = Image.open(image_file).convert("RGB")
    image = image.resize(IMG_SIZE)

    img = np.expand_dims(np.array(image), axis=0)
    preds = model.predict(img)[0]

    idx = int(np.argmax(preds))

    return {
        "crop": classes[idx],
        "confidence": round(float(preds[idx]) * 100, 2)
    }


# LOAD DISEASE MODEL
def load_crop_model(crop_name):
    if crop_name in _loaded_models:
        return _loaded_models[crop_name], _loaded_classes[crop_name]

    model_path = os.path.join(MODEL_DIR, f"{crop_name}_disease_model.keras")
    class_path = os.path.join(MODEL_DIR, f"{crop_name}_classes.json")

    model = tf.keras.models.load_model(model_path)

    with open(class_path) as f:
        class_names = json.load(f)

    _loaded_models[crop_name] = model
    _loaded_classes[crop_name] = class_names

    return model, class_names


# MAIN DISEASE PREDICTION
def predict_disease(user_crop, image_file):

    # Predict crop
    crop_pred = predict_crop(image_file)

    if crop_pred["crop"] != user_crop:
        return {
            "status": "crop_mismatch",
            "message": "Uploaded image does not match selected crop.",
            "predicted_crop": crop_pred["crop"],
            "predicted_confidence": crop_pred["confidence"]
        }

    # Load correct disease model
    model, class_names = load_crop_model(user_crop)

    image = Image.open(image_file).convert("RGB")
    image = image.resize(IMG_SIZE)

    img = np.expand_dims(np.array(image), axis=0)
    preds = model.predict(img)[0]

    top_idx = preds.argsort()[-3:][::-1]

    results = [{
        "disease": class_names[i],
        "confidence": round(float(preds[i]) * 100, 2)
    } for i in top_idx]

    top = results[0]

    if top["confidence"] < 60:
        return {
            "status": "uncertain",
            "message": "Image is unclear. Please upload a clear leaf photo.",
            "predictions": results
        }

    return {
        "status": "disease_detected",
        "message": f"High confidence diagnosis: {top['disease']}",
        "predictions": results
    }
