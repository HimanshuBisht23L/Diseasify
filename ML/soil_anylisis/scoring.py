def score_crop(rules, soil):
    score = 0
    total = 0
    reasons = []

    for key, rule in rules.items():
        if key not in soil:
            continue

        total += 1
        value = soil[key]

        if key == "pH":
            if rule[0] <= value <= rule[1]:
                score += 1
                reasons.append("pH suitable")

        elif key == "moisture":
            if rule[0] <= value <= rule[1]:
                score += 1
                reasons.append("Moisture suitable")

        else:
            if value >= rule:
                score += 1
                reasons.append(f"{key} sufficient")

    confidence = round((score / total) * 100, 2) if total > 0 else 0
    return confidence, reasons
