export const CropDiagnosis = async (file, crop) => {

    try {

        const formData = new FormData();
        formData.append("file", file)
        formData.append("crop", crop)

        const result = await fetch('http://127.0.0.1:8000/predict-disease', {
            method: "POST",
            body: formData
        })

        if (!result.ok) {
            const error = await res.text();
            return {
                success: false,
                error
            }
        }

        const data = await result.json();

        return {
            success: true,
            result: data
        }
    } catch (error) {
        return {
            success: false,
            error
        }
    }

}