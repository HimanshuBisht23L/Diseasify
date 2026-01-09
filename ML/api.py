from fastapi import FastAPI, File, UploadFile, Form
from diseasse_predict import predict_disease
from soil_anylisis.recommender import recommend_crops

app = FastAPI()


@app.get('/')
def hello():
    return "Hello World!!"

@app.post("/predict")
def predict(data: dict):

    required = ["pH", "nitrogen", "phosphorus", "potassium", "moisture"]
    for r in required:
        if r not in data:
            return {"error": f"{r} is required"}

    soil = {
        "pH": float(data["pH"]),
        "nitrogen": int(data["nitrogen"]),
        "phosphorus": int(data["phosphorus"]),
        "potassium": int(data["potassium"]),
        "moisture": int(data["moisture"])
    }

    results = recommend_crops(soil)

    if not results["recommended_crops"]:
        return {
            "soil": soil,
            "recommended_crops": [],
            "error": "Soil conditions are not suitable for any crop at the moment."
        }

    return {
        "soil": soil,
        "recommended_crops": results["recommended_crops"][:5],
        "error": None
    }


@app.post("/predict-disease")
async def predict_crop_disease(
    crop: str = Form(...),
    file: UploadFile = File(...)
):
    result = predict_disease(crop.lower(), file.file)

    return {
        "success": True,
        "selected_crop": crop.lower(),
        **result
    }