export function generateMarketAdvice(crop, mandi, msp, trend) {

    const avg7DayPrice = trend?.reduce((acc, item) => acc + item.price, 0) / trend?.length || 0;

    let status = "yellow";
    let tag = "Stable";
    let action = "Hold stock";
    let text = "Stable";

    if (mandi?.price >= msp * 1.05 && mandi?.price > avg7DayPrice) {
        status = "green";
        tag = "Price Rising";
        text = "High";
        action = "Consider selling 50% stock";
    }
    else if (mandi?.price < msp) {
        status = "red";
        tag = "Price Falling";
        text = "Low";
        action = "Avoid selling today";
    }

    return {
        status,
        tag,
        message: `${crop?.name} price is ${text} today in ${mandi?.name}, ${mandi?.state}, ${mandi?.district} – ₹${mandi?.price}/qtl. ${action}.`
    };
}
