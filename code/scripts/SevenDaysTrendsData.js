// generate7DayMarketHistory_toFile.js
import fs from "fs";

const crops = [
    "rice", "wheat", "maize", "barley", "sorghum", "pearl_millet", "finger_millet",
    "chickpea", "pigeon_pea", "green_gram", "black_gram", "lentil",
    "groundnut", "soybean", "mustard", "sunflower", "sesame",
    "sugarcane", "cotton", "jute",
    "potato", "onion", "tomato", "brinjal", "cabbage",
    "millets", "bajra", "castor"
];

const mandis = [
    "kolkata", "ludhiana", "bhopal", "indore", "ahmedabad",
    "muzaffarnagar", "agra", "nashik", "bangalore", "jaipur"
];

// realistic base prices (₹/quintal)
const basePrice = {
    rice: 3200, wheat: 2250, maize: 1850, barley: 2100,
    sorghum: 2300, pearl_millet: 2400, finger_millet: 2600,
    chickpea: 5400, pigeon_pea: 6200, green_gram: 4800,
    black_gram: 4600, lentil: 5200,
    groundnut: 5800, soybean: 4500, mustard: 5600,
    sunflower: 6000, sesame: 6800,
    sugarcane: 350, cotton: 6800, jute: 5200,
    potato: 1200, onion: 2500, tomato: 3000,
    brinjal: 1500, cabbage: 1400,
    millets: 2200, bajra: 2400, castor: 6000
};

const DAYS = 7;
const today = new Date();

const history = [];

for (const crop of crops) {
    for (const mandi of mandis) {
        let price = basePrice[crop] * (0.96 + Math.random() * 0.08);

        for (let i = DAYS - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);

            const dailyChange = 1 + (Math.random() * 0.04 - 0.02);
            price = Math.round(price * dailyChange);

            history.push({
                cropId: crop,
                mandiId: mandi,
                price,
                date: date.toISOString().split("T")[0]
            });
        }
    }
}

// WRITE DIRECTLY TO FILE
fs.writeFileSync(
    "7DaysTrendDB.json",
    JSON.stringify(history, null, 2),
    "utf-8"
);

console.log("✅ 7DaysTrendDB.json created successfully");

// IMPORTANT: After this copy that in public/data/7DaysTrendDB.json and then run seedData.js script
