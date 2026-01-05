from fastapi import FastAPI
import joblib

app = FastAPI()
model = joblib.load("crop_model.pkl")

@app.post("/predict")
def predict(data: dict):
    X = [[
        data["pH"],
        data["nitrogen"],
        data["phosphorus"],
        data["potassium"],
        data["moisture"]
    ]]

    preds = model.predict(X)[0]

    crops = ["Rice","Wheat","Maize","Cotton","Sugarcane","Millets"]

    return {
        crop: round(float(score), 2)
        for crop, score in zip(crops, preds)
    }
