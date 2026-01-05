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

// base realistic prices (₹/quintal)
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

// mandi influence (transport + demand)
const mandiFactor = {
    kolkata: 1.02,
    ludhiana: 1.05,
    bhopal: 1.00,
    indore: 1.03,
    ahmedabad: 1.06,
    muzaffarnagar: 1.04,
    agra: 0.98,
    nashik: 1.01,
    bangalore: 1.07,
    jaipur: 1.00
};

const marketPrices = [];

for (const crop of crops) {
    for (const mandi of mandis) {
        const base = basePrice[crop];
        const factor = mandiFactor[mandi];

        // small natural fluctuation (±4%)
        const variation = 1 + (Math.random() * 0.08 - 0.04);

        const finalPrice = Math.round(base * factor * variation);

        marketPrices.push({
            cropId: crop,
            mandiId: mandi,
            price: finalPrice,
            date: "2025-01-05"
        });
    }
}

// then copy that data in MarketPriceDB.json
console.log(JSON.stringify(marketPrices, null, 2));


