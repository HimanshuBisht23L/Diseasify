import { DiagnoseModel } from "@/models/UserModel";

export const CropDiagnosis = async (file, crop) => {

    try {

        const formData = new FormData();
        formData.append("file", file)
        formData.append("crop", crop)

        const result = await fetch('https://student4532-diseasify-ml.hf.space/predict-disease', {
            method: "POST",
            body: formData
        })

        if (!result.ok) {
            const error = await result.text();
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


export async function GetScanData(scanId) {
    try {
        const scandData = await DiagnoseModel.findById(scanId);

        const res = {
            diagnoseResult: scandData.diagnoseResult,
            image: scandData.image,
            disease: scandData.disease
        };

        return {
            success: true,
            result: res
        }
    } catch (error) {
        return {
            success: false,
            error
        }
    }
}