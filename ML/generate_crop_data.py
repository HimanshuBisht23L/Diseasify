import random
import pandas as pd

crops = {
    # 🌾 CEREALS & MILLETS
    "rice": {"pH": (5.5, 7.0), "moisture": (60, 100), "nitrogen": 60},
    "wheat": {"pH": (6.0, 7.5), "moisture": (40, 70), "nitrogen": 50},
    "maize": {"pH": (5.5, 7.5), "moisture": (40, 60), "nitrogen": 40},
    "barley": {"pH": (6.0, 7.5), "moisture": (30, 60), "nitrogen": 40},
    "sorghum": {"pH": (5.5, 8.0), "moisture": (30, 60)},
    "pearl_millet": {"pH": (5.0, 8.5), "moisture": (20, 50)},
    "finger_millet": {"pH": (5.0, 7.5), "moisture": (30, 60)},

    # 🌿 PULSES
    "chickpea": {"pH": (6.0, 8.0), "moisture": (30, 50), "phosphorus": 25},
    "pigeon_pea": {"pH": (5.5, 7.5), "moisture": (40, 60), "nitrogen": 30},
    "green_gram": {"pH": (6.0, 7.5), "moisture": (40, 60)},
    "black_gram": {"pH": (6.0, 7.5), "moisture": (40, 60)},
    "lentil": {"pH": (6.0, 7.5), "moisture": (30, 50), "phosphorus": 20},

    # 🌻 OILSEEDS
    "groundnut": {"pH": (6.0, 7.5), "moisture": (40, 60)},
    "soybean": {"pH": (6.0, 7.5), "moisture": (40, 60), "phosphorus": 30},
    "mustard": {"pH": (6.0, 7.5), "moisture": (30, 50), "nitrogen": 40},
    "sunflower": {"pH": (6.0, 8.0), "moisture": (30, 60), "potassium": 100},
    "sesame": {"pH": (5.5, 8.0), "moisture": (30, 50)},

    # 🍬 CASH CROPS
    "sugarcane": {"pH": (6.0, 7.5), "moisture": (60, 90), "nitrogen": 80},
    "cotton": {"pH": (6.0, 8.0), "moisture": (30, 60), "potassium": 120},
    "jute": {"pH": (6.0, 7.5), "moisture": (60, 80), "nitrogen": 60},

    # 🥔 VEGETABLES
    "potato": {"pH": (5.5, 6.5), "moisture": (50, 70), "potassium": 120},
    "onion": {"pH": (6.0, 7.0), "moisture": (40, 60), "potassium": 100},
    "tomato": {"pH": (5.5, 7.0), "moisture": (40, 60), "phosphorus": 30},
    "brinjal": {"pH": (5.5, 7.5), "moisture": (40, 60)},
    "cabbage": {"pH": (6.0, 7.5), "moisture": (50, 70)},

    # 🌱 HARDY
    "millets": {"pH": (5.0, 8.0), "moisture": (20, 50)},
    "bajra": {"pH": (5.0, 8.5), "moisture": (20, 50)},
    "castor": {"pH": (5.5, 8.0), "moisture": (30, 60)}
}


def score(crop, pH, N, P, K, M):
    s = 0
    rules = crops[crop]

    if "pH" in rules and rules["pH"][0] <= pH <= rules["pH"][1]: s += 1
    if "moisture" in rules and rules["moisture"][0] <= M <= rules["moisture"][1]: s += 1
    if "nitrogen" in rules and N >= rules["nitrogen"]: s += 1
    if "potassium" in rules and K >= rules["potassium"]: s += 1

    return s / 4   # normalize 0–1

rows = []

for _ in range(12000):
    pH = round(random.uniform(4.5, 8.5), 2)
    N  = random.randint(20, 250)
    P  = random.randint(10, 120)
    K  = random.randint(50, 300)
    M  = random.randint(20, 90)

    row = {
        "pH": pH,
        "nitrogen": N,
        "phosphorus": P,
        "potassium": K,
        "moisture": M
    }

    for crop in crops:
        row[crop] = score(crop, pH, N, P, K, M)

    rows.append(row)

df = pd.DataFrame(rows)
df.to_csv("soil_crop_data.csv", index=False)

print("✅ soil_crop_data.csv created")
