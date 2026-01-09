import { formatCropName } from "@/utils/FormatCropNames";
import { analyzeSoilRuleBased } from "./SoilRuleBaseService";


// RULE-BASED SOIL HEALTH LOGIC
async function analyzeSoilOtherDetailsBased(data) {
  const { pH, nitrogen, phosphorus, potassium, moisture } = data;

  const advisories = [];
  const fertilizers = [];

  let soilStatus = "Healthy";
  let statusColor = "text-[var(--color-accent)]";

  // pH condition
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

  // Fertilizer advisory
  if (nitrogen < 50) fertilizers.push("Urea or Ammonium Sulphate (Nitrogen)");
  if (phosphorus < 30) fertilizers.push("DAP or SSP (Phosphorus)");
  if (potassium < 120) fertilizers.push("MOP (Potassium)");

  if (fertilizers.length === 0) {
    fertilizers.push("Balanced NPK maintenance dose");
  }

  if (advisories.length === 0) {
    advisories.push("No specific warnings. Good to go!");
  }

  return {
    soilStatus,
    statusColor,
    fertilizers,
    advisories,
  };
}


//  MAIN SOIL ANALYSIS ENGINE
export async function analyzeSoilEngine(data) {

  // backend Call
  const cropResult = await analyzeSoilRuleBased(data);
  const EachCropsData = cropResult.recommended_crops.map((c) => {
    const cropName = formatCropName(c.crop);
    return {
      crop: cropName,
      confidence: c.confidence,
      reasons: c.reasons
    }
  });

  // Soil health analysis 
  const ruleResult = await analyzeSoilOtherDetailsBased(data);

  // CropsNames correct format
  const crops = cropResult.recommended_crops.map(c =>
    formatCropName(c.crop)
  );

  // overall confidence
  const confidence = cropResult.recommended_crops.length
    ? Math.round(cropResult.recommended_crops[0].confidence)
    : 0;


  return {
    soilStatus: ruleResult.soilStatus,
    statusColor: ruleResult.statusColor,

    confidence,
    crops,
    cropResult: EachCropsData,

    fertilizers: ruleResult.fertilizers,
    advisories: ruleResult.advisories,

    metrics: {
      pH: parseFloat(data.pH) || 0,
      nitrogen: Number(data.nitrogen) || 0,
      phosphorus: Number(data.phosphorus) || 0,
      potassium: Number(data.potassium) || 0,
      moisture: Number(data.moisture) || 0,
    },
    error: cropResult?.error
  };
}
