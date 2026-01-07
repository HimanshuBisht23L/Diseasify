import tensorflow as tf
from tensorflow.keras import layers, models
import json
import os


# CONFIG
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 20
DATASET_DIR = "./dataset/CropClassifiers"
MODEL_DIR = "models"

os.makedirs(MODEL_DIR, exist_ok=True)


# LOAD DATASET
train_ds = tf.keras.preprocessing.image_dataset_from_directory(
    DATASET_DIR,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    validation_split=0.2,
    subset="training",
    seed=42,
    label_mode="int"
)

val_ds = tf.keras.preprocessing.image_dataset_from_directory(
    DATASET_DIR,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    validation_split=0.2,
    subset="validation",
    seed=42,
    label_mode="int"
)

class_names = train_ds.class_names
print("🌱 Crop Classes:", class_names)

# Save classes
with open(os.path.join(MODEL_DIR, "crop_classifiers_classes.json"), "w") as f:
    json.dump(class_names, f)


# PERFORMANCE OPTIMIZATION
AUTOTUNE = tf.data.AUTOTUNE
train_ds = train_ds.prefetch(AUTOTUNE)
val_ds = val_ds.prefetch(AUTOTUNE)

# DATA AUGMENTATION
data_augmentation = tf.keras.Sequential([
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.15),
    layers.RandomZoom(0.15),
    layers.RandomContrast(0.15),
])

# MODEL
model = models.Sequential([
    layers.Rescaling(1./255, input_shape=(224, 224, 3)),
    data_augmentation,

    layers.Conv2D(32, 3, activation="relu"),
    layers.MaxPooling2D(),

    layers.Conv2D(64, 3, activation="relu"),
    layers.MaxPooling2D(),

    layers.Conv2D(128, 3, activation="relu"),
    layers.MaxPooling2D(),

    layers.Dropout(0.35),

    layers.Flatten(),
    layers.Dense(128, activation="relu"),
    layers.Dense(len(class_names), activation="softmax")
])

model.summary()

# COMPILE
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

# TRAIN
history = model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=EPOCHS
)

# SAVE MODEL
model.save(os.path.join(MODEL_DIR, "crop_classifier_model.keras"))

print("✅ Crop classifier trained & saved successfully")
