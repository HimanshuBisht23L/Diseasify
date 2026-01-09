export async function FetchCropDetail() {
    try {
        const res = await fetch("https://diseasifyapp.vercel.app/api/cropdetail", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }
        });
        const cropDB = await res.json();
        return cropDB;
    } catch (error) {
        console.log(error);
    }
}