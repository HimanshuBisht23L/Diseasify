export function MakeXAxisofTrend(trend) {
    if (!trend?.length) return [];
    const CorrectTrendData = trend?.map((item) => ({
        day: new Date(item.date).toLocaleDateString("en-IN", {
            weekday: "short"
        }),
        price: Number(item.price)
    }));

    return CorrectTrendData;
};


export function getMandiStatus(price, msp) {
    if (!price || !msp) return "yellow";
    const percent = ((price - msp) / msp) * 100;
    if (percent > 1) return "green";
    if (percent < -1) return "red";
    return "yellow";
};

export function getDistanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}