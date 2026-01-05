export function calculateConfidence({ mode, metrics }) {
    if (!metrics) return null;
    // Ideal soil values (can vary by crop later) -> 1st method
    const IDEAL = {
        pH: 6.5,
        nitrogen: 120,
        phosphorus: 60,
        potassium: 90,
    };

    // Maximum acceptable deviation -> 2nd method
    const MAX_DEVIATION = {
        pH: 2,
        nitrogen: 80,
        phosphorus: 50,
        potassium: 70,
    };

    let score = 100;

    // DISTANCE FROM IDEAL 
    Object.keys(IDEAL).forEach((key) => {
        const value = metrics[key];

        // Missing data penalty
        if (value === undefined || value === null || value === "") {
            score -= 8;
            return;
        }

        const deviation = Math.abs(value - IDEAL[key]);

        // Penalty proportional to deviation
        const penalty = (deviation / MAX_DEVIATION[key]) * 10;
        score -= penalty;
    });

    // pH realistic range
    if (metrics.pH < 4 || metrics.pH > 9) {
        score -= 10;
    }

    // Nutrient realism check
    ["nitrogen", "phosphorus", "potassium"].forEach((n) => {
        if (metrics[n] < 10 || metrics[n] > 350) {
            score -= 6;
        }
    });

    // Mode reliability
    score += mode === "advanced" ? 5 : -8;

    // confidence like real systems
    score = Math.round(score);
    score = Math.max(60, Math.min(score, 98));

    return score;
}
