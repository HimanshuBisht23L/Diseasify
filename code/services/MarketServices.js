export async function fetchLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) reject("Geolocation not supported");
        navigator.geolocation.getCurrentPosition((pos) => {
            const location = {
                latitude: (pos.coords.latitude).toFixed(2),
                longitude: (pos.coords.longitude).toFixed(2)
            }
            resolve(location)
        },
            (err) => {
                reject(err)
            }
        );
    });
}


export function sortMandis(data, way) {
    if (way === "Best Price") return [...data].sort((a, b) => b.price - a.price);
    if (way === "Nearest Mandi") return [...data].sort((a, b) => a.distance - b.distance);
    return data;
};



