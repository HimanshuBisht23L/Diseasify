export async function analyzeSoilRuleBased(data) {
    const res = await fetch("https://student4532-diseasify-ml.hf.space/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("ML service failed");

    return await res.json();
}
