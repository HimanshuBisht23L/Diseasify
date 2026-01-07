from soil_anylisis.crop_rules import crops
from soil_anylisis.scoring import score_crop

def recommend_crops(soil, min_confidence=50):
    results = []

    for crop, rules in crops.items():
        confidence, reasons = score_crop(rules, soil)

        if confidence >= min_confidence:
            results.append({
                "crop": crop,
                "confidence": confidence,
                "reasons": reasons
            })

    results.sort(key=lambda x: x["confidence"], reverse=True)
    return results
