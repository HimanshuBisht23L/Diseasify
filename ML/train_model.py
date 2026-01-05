import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib

df = pd.read_csv("soil_crop_data.csv")

X = df[["pH","nitrogen","phosphorus","potassium","moisture"]]
y = df.drop(columns=X.columns)

model = RandomForestRegressor(
    n_estimators=300,
    max_depth=15,
    random_state=42
)

model.fit(X, y)
joblib.dump(model, "crop_model.pkl")

print("✅ ML model trained")
