def score_crop(rules, soil):
    score = 0
    total = 0
    reasons = []

    for key, rule in rules.items():
        total += 1

        if key == "pH":
            if rule[0] <= soil["pH"] <= rule[1]:
                score += 1
                reasons.append("pH suitable")

        elif key == "moisture":
            if rule[0] <= soil["moisture"] <= rule[1]:
                score += 1
                reasons.append("moisture suitable")

        else:
            if soil[key] >= rule:
                score += 1
                reasons.append(f"{key} sufficient")

    confidence = round((score / total) * 100, 2)
    return confidence, reasons
