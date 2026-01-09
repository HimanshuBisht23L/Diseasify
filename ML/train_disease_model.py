import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing import image_dataset_from_directory
import json
import os

# CONFIGURATION
CROP_NAME = "corn"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "./dataset/corn")
MODELS_DIR = os.path.join(BASE_DIR, "models")

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS_INITIAL = 10
EPOCHS_FINE = 8

# Verify Paths
print(f"Dataset Path: {DATASET_PATH}")
if not os.path.exists(DATASET_PATH):
    raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")

os.makedirs(MODELS_DIR, exist_ok=True)

# LOAD DATASET
train_ds = image_dataset_from_directory(
    DATASET_PATH,
    validation_split=0.2,
    subset="training",
    seed=42,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE
)

val_ds = image_dataset_from_directory(
    DATASET_PATH,
    validation_split=0.2,
    subset="validation",
    seed=42,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE
)

class_names = train_ds.class_names
print("CLASSES:", class_names)

# Calculate Class Weights (Fixes Imbalance)
class_counts = {}
for class_name in class_names:
    class_path = os.path.join(DATASET_PATH, class_name)
    count = len(os.listdir(class_path))
    class_counts[class_name] = count

print("Class Counts:", class_counts)

total_samples = sum(class_counts.values())
num_classes = len(class_names)
class_weights = {}

for i, class_name in enumerate(class_names):
    # Weight = Total / (Num_Classes * Count)
    # Handle potentially empty classes safely
    if class_counts[class_name] > 0:
        weight = total_samples / (num_classes * class_counts[class_name])
    else:
        weight = 1.0
    class_weights[i] = weight

print("Class Weights:", class_weights)

# Save class names (VERY IMPORTANT)
with open(os.path.join(MODELS_DIR, f"{CROP_NAME}_classes.json"), "w") as f:
    json.dump(class_names, f)

AUTOTUNE = tf.data.AUTOTUNE
train_ds = train_ds.prefetch(AUTOTUNE)
val_ds = val_ds.prefetch(AUTOTUNE)

# DATA AUGMENTATION (FIXES HEALTHY BIAS)
data_augmentation = models.Sequential([
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.15),
    layers.RandomZoom(0.15),
    layers.RandomContrast(0.2),
])

# BASE MODEL
base_model = tf.keras.applications.MobileNetV2(
    input_shape=(224, 224, 3),
    include_top=False,
    weights="imagenet"
)

base_model.trainable = False

# MODEL
model = models.Sequential([
    data_augmentation,
    layers.Rescaling(1./255),
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dense(128, activation="relu"),
    layers.Dropout(0.4),
    layers.Dense(len(class_names), activation="softmax")
])

# INITIAL TRAINING
model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=EPOCHS_INITIAL,
    class_weight=class_weights
)

# FINE-TUNING (CRITICAL PART)
base_model.trainable = True

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=EPOCHS_FINE,
    class_weight=class_weights
)

# SAVE MODEL
model.save(os.path.join(MODELS_DIR, f"{CROP_NAME}_disease_model"), save_format="tf")
print(f"{CROP_NAME.upper()} disease model saved successfully at {MODELS_DIR}")
