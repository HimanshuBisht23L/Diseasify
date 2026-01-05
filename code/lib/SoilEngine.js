import { analyzeSoilML } from "@/lib/SoilMLService";
import { FetchCropDetail } from "./FetchCropDetail";

function isCropAllowed(crop, data) {
  const { pH, nitrogen, phosphorus, potassium, moisture } = data;
  let match = 0;
  let total = 0;

  if (crop.pH) {
    total++;
    if (pH >= crop.pH.min && pH <= crop.pH.max) match++;
  }

  if (crop.moisture) {
    total++;
    if (moisture >= crop.moisture.min && moisture <= crop.moisture.max) match++;
  }

  if (crop.nitrogen) {
    total++;
    if (nitrogen >= crop.nutrients.nitrogen) match++;
  }

  if (crop.phosphorus) {
    total++;
    if (phosphorus >= crop.nutrients.phosphorus) match++;
  }

  if (crop.potassium) {
    total++;
    if (potassium >= crop.nutrients.potassium) match++;
  }

  // Allow if at least 60% conditions match
  return match / total >= 0.6;
}


// RULE-BASED ENGINE
async function analyzeSoilRuleBased(data, cropDB) {
  const { pH, nitrogen, phosphorus, potassium, moisture } = data;

  const advisories = [];
  const fertilizers = [];
  let soilStatus = "Healthy";
  let statusColor = "text-[var(--color-accent)]";

  // Soil health
  if (pH < 5.5) {
    soilStatus = "Acidic";
    statusColor = "text-red-400";
    advisories.push("Apply agricultural lime to reduce acidity.");
  } else if (pH > 7.5) {
    soilStatus = "Alkaline";
    statusColor = "text-yellow-400";
    advisories.push("Apply gypsum to reduce alkalinity.");
  }

  // Moisture advisory
  if (moisture < 40) advisories.push("Soil moisture is low. Consider irrigation.");
  if (moisture > 80) advisories.push("Excess moisture detected. Improve drainage.");

  // Fertilizers
  if (nitrogen < 50) fertilizers.push("Urea or Ammonium Sulphate (Nitrogen)");
  if (phosphorus < 30) fertilizers.push("DAP or SSP (Phosphorus)");
  if (potassium < 120) fertilizers.push("MOP (Potassium)");
  if (fertilizers.length === 0) fertilizers.push("Balanced NPK maintenance dose");

  const crops = cropDB.cropDB
    .filter(crop => isCropAllowed(crop, data))
    .map(crop => crop.name);


  return {
    soilStatus,
    statusColor,
    crops: crops.length ? crops : ["Millets", "Pulses"],
    fertilizers,
    advisories,
  };
}

//HYBRID (RULES + ML)
export async function analyzeSoilEngine(data) {
  let mlResult = null;

  try {
    mlResult = await analyzeSoilML(data);
  } catch (err) {
    console.log("⚠ ML unavailable, using rule-based results");
  }

  const cropDB = await FetchCropDetail();
  const ruleResult = await analyzeSoilRuleBased(data, cropDB);
  let finalCrops = ruleResult.crops;

  // ML-based ranking (ONLY reorder, never add/remove)
  if (mlResult && typeof mlResult === "object") {
    finalCrops = ruleResult.crops
      .map(crop => ({
        name: crop,
        score: mlResult[crop] ?? 0
      }))
      .sort((a, b) => b.score - a.score)
      .map(c => c.name);
  }

  return {
    ...ruleResult,
    soilStatus: ruleResult.soilStatus, // rules decide soil type
    crops: finalCrops,                 // ML only ranks crops
    confidence: mlResult
      ? Math.round(Math.max(...Object.values(mlResult)) * 100)
      : null,
    metrics: data,
  };

}
