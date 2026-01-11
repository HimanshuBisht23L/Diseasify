'use client'

import Navbar from '@/components/Navbar'
import { diseaseInfo } from '@/lib/DiseaseInfo';
import { userContext } from '@/Provider/UserProvider';
import { prettifyDiseaseName } from '@/utils/FormatCropNames';
import { useSearchParams } from 'next/navigation';
import React, { useContext, useEffect, useRef, useState } from 'react'
import { Upload, FileText, Trash2, Camera, Save } from 'react-feather';

export default function DiagnosePage() {

    const { user } = useContext(userContext);
    const searched = useSearchParams();
    const scanId = searched.get("scanId");


    const [diagnose, setDiagnose] = useState("");
    const [loading, setLoading] = useState(false);
    const [cropName, setCropName] = useState("");
    const [src, setSrc] = useState(null);
    const [file, setFile] = useState(null);
    const [savedDiagnosisMsg, setSavedDiagnosisMsg] = useState("");
    const [isAlreadySaved, setisAlreadySaved] = useState(false);


    const [isCameraOpen, setIsCameraOpen] = useState(false)
    const videoRef = useRef(null)
    const canvasRef = useRef(null)


    useEffect(() => {
        if (!scanId) return;

        const fetchScanData = async () => {
            const res = await fetch(`/api/diagnose-disease/${scanId}`);
            const data = await res.json();
            if (data.success) {
                setisAlreadySaved(true);
                setDiagnose(JSON.parse(data?.data?.result?.diagnoseResult))
                setSrc(data?.data?.result?.image)

                const savedRes = JSON.parse(data?.data?.result?.diagnoseResult);
                console.log(savedRes)
                if (savedRes?.type === "disease_found") {
                    setCropName(savedRes?.crop);
                } else {
                    setCropName(savedRes?.selectedCrop);
                }
            }
        }
        fetchScanData();

    }, [scanId])


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFile(file)
            setSrc(URL.createObjectURL(file));
        }
    };

    const handleAnalyze = async () => {

        if (!src || !cropName) {
            console.log("Crop Name or image is missing !!");
            return;
        }
        setLoading(true);

        try {

            const formdata = new FormData();
            formdata.append('file', file)
            formdata.append('crop', cropName);

            const res = await fetch('/api/diagnose-disease', {
                method: "POST",
                body: formdata
            })

            const data = await res.json();
            console.log(data)

            if (!data.success) {
                console.log("failed")
                return
            }

            if (data.result.status === 'crop_mismatch') {
                setDiagnose({
                    type: "mismatch",
                    selectedCrop: cropName,
                    predictedCrop: data.result.predicted_crop,
                    confidence: data.result.predicted_confidence
                })
                return;
            }


            const topPrediction = data.result.predictions[0];
            const diseaseKey = topPrediction.disease;
            const confidence = topPrediction.confidence;

            const info = diseaseInfo[diseaseKey];

            const isHealthy = diseaseKey.toLowerCase().includes("healthy");

            setDiagnose({
                type: "disease_found",
                crop: cropName,
                disease: isHealthy ? "Healthy" : prettifyDiseaseName(diseaseKey),
                confidence,
                isHealthy,
                info
            });


        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false)
        }

    }


    useEffect(() => {
        if (!isCameraOpen) return

        let stream

        async function startCamera() {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
                audio: false,
            })

            if (videoRef.current) {
                videoRef.current.srcObject = stream
                await videoRef.current.play()
            }
        }

        startCamera()

        return () => {
            if (stream) {
                stream.getTracks().forEach(t => t.stop())
            }
        }
    }, [isCameraOpen])



    async function openCamera() {
        setIsCameraOpen(true)
    }

    function capturePhoto(e) {
        e.preventDefault()
        e.stopPropagation()

        const video = videoRef.current
        const canvas = canvasRef.current

        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        canvas.getContext("2d").drawImage(video, 0, 0)

        const image = canvas.toDataURL("image/jpeg")
        const uid = user?._id;
        canvas.toBlob(blob => {
            const file = new File([blob], `${uid}.jpg`, { type: "image/jpeg" })
            setFile(file)
        })
        setSrc(image)
        setIsCameraOpen(false)

        // stop camera
        video.srcObject.getTracks().forEach(t => t.stop())
        video.srcObject = null
    }


    const handleClear = () => {
        setSrc(null);
        setFile(null)
        setDiagnose("");
        setLoading(false);
        setisAlreadySaved(false);
    }


    const handleSave = async () => {
        if (!file || !diagnose) {
            alert("Diagnose Some Plant First !!")
            return;
        }

        if (isAlreadySaved) {
            alert("Already Saved !!\nTo see visit Dashboard")
            return;
        }

        const formdata = new FormData();
        formdata.append('file', file)
        formdata.append('crop', cropName);
        formdata.append('diagnose', JSON.stringify(diagnose));

        if (diagnose?.type === "disease_found") {
            formdata.append('disease', diagnose?.disease);
            formdata.append('confidence', diagnose?.confidence);
        }

        const res = await fetch('/api/diagnose-disease/save', {
            method: "POST",
            body: formdata
        })

        const data = await res.json();

        if (data) {
            setSavedDiagnosisMsg(data.message);
            setTimeout(() => {
                setSavedDiagnosisMsg("");
            }, 2000);
            if (data.success) {
                setisAlreadySaved(true);
            }
        }
    }

    return (
        <>
            <canvas ref={canvasRef} className="hidden" />
            <Navbar />
            <section className='bg-[var(--color-secondary)] min-h-screen pb-5'>
                <main className="max-w-6xl mx-auto px-4 py-8 md:px-6 md:py-16">
                    <section className="text-center mb-8 md:mb-16">
                        <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">
                            Crop Disease <span className="text-[var(--color-accent)]">Diagnosis</span>
                        </h1>
                        <p className="text-base md:text-lg text-gray-400 max-w-2xl mx-auto">
                            Identify plant health issues instantly. Upload a clear photo of the affected area and our AI will help you find the cause and treatment.
                        </p>
                    </section>

                    <div className="grid grid-rows-1 gap-8 md:gap-15">
                        <div className="flex flex-col space-y-6 items-center md:items-stretch">
                            <div className="relative w-full flex justify-center">
                                <label className="flex flex-col items-center justify-center w-full max-w-md h-[250px] md:h-[300px] border-2 border-dashed border-white/20 rounded-3xl bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/80 hover:border-[var(--color-accent)]/50 transition-all cursor-pointer hover:shadow-lg overflow-hidden group">
                                    {
                                        isCameraOpen ? (
                                            <div className="relative w-full h-full">
                                                <video
                                                    ref={videoRef}
                                                    autoPlay
                                                    playsInline
                                                    className="w-full h-full object-cover rounded-3xl"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={(e) => capturePhoto(e)}
                                                    className="absolute z-10 bottom-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-black px-6 py-2 rounded-full font-semibold shadow-lg"
                                                >
                                                    Take Photo
                                                </button>
                                            </div>)
                                            :
                                            src ? (
                                                <div className="relative w-full h-full">
                                                    <img src={src} alt="Preview" className="w-full h-full object-fill" />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <p className="text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">Change Image</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <div className="p-5 bg-[var(--color-secondary)] rounded-2xl shadow-sm mb-4 transition-transform duration-300 border border-white/5 group-hover:scale-104">
                                                        <Upload className="w-6 h-6 text-[var(--color-accent)]" />
                                                    </div>
                                                    <p className="mb-2 text-gray-300 font-semibold text-base md:text-lg text-center px-2">Click to upload or drag and drop</p>
                                                    <p className="text-xs md:text-sm text-gray-500 uppercase tracking-widest font-medium text-center">PNG, JPG or JPEG (MAX. 10MB)</p>
                                                </div>
                                            )
                                    }
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            </div>
                            <div className='flex flex-col justify-center gap-3 items-center w-full max-w-md mx-auto'>
                                <select required onChange={(e) => setCropName(e.target.value)} className='cursor-pointer border-white/10 p-3 flex items-center justify-center text-center rounded-[6px] bg-[var(--color-primary)] w-full text-blue-400 transition-all border'>
                                    <option value={""} disabled hidden>Select Crop</option>
                                    <option value="apple">Apple</option>
                                    <option value="cherry">Cherry</option>
                                    <option value="corn">Corn</option>
                                    <option value="grape">Grape</option>
                                    <option value="peach">Peach</option>
                                    <option value="potato">Potato</option>
                                    <option value="strawberry">Strawberry</option>
                                    <option value="tomato">Tomato</option>
                                </select>
                                <button
                                    onClick={handleAnalyze}
                                    disabled={loading}
                                    className="cursor-pointer w-full bg-[var(--color-accent)] text-black py-3 px-4 rounded-[6px] font-semibold text-base md:text-lg hover:bg-[#e6c200] transition-all transform active:scale-[0.98] shadow-[0_0_20px_rgba(255,215,0,0.3)] disabled:opacity-50 disabled:cursor-not-allowed text-center"
                                >
                                    {loading ? "Analyzing..." : "Analyze Crop Health"}
                                </button>
                                <div className="flex flex-col gap-3 w-full">
                                    <div onClick={() => openCamera()} className="cursor-pointer border-white/10 p-3 flex items-center justify-center rounded-[6px] bg-[var(--color-primary)] w-full hover:bg-[var(--color-primary)]/80 text-blue-400 hover:text-blue-300 transition-all border">
                                        <Camera size={20} className="mr-2" />
                                        <span>Capture</span>
                                    </div>
                                    <div onClick={handleClear} className="cursor-pointer border-white/10 p-3 flex items-center justify-center rounded-[6px] bg-[var(--color-primary)] w-full hover:bg-[var(--color-primary)]/80 text-red-400 hover:text-red-300 transition-all border">
                                        <Trash2 size={20} className="mr-2" />
                                        <span>Clear</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[var(--color-primary)] rounded-3xl border border-white/10 p-4 md:p-6 flex flex-col shadow-xl">
                            <div className="flex flex-row flex-wrap items-center justify-between mb-4 md:mb-6 gap-3">
                                <div className="flex items-center space-x-2 flex-grow justify-between">
                                    <div className="flex items-center space-x-2">
                                        <FileText className="w-5 h-5 text-[var(--color-accent)]" />
                                        <h3 className="font-bold text-white text-lg md:text-xl whitespace-nowrap">Diagnosis Result</h3>
                                    </div>
                                    <div className="relative group flex items-center float-right">
                                        <Save
                                            size={22}
                                            className="text-[var(--color-accent)] hover:text-[var(--color-accent)]/80 cursor-pointer transition-colors"
                                            onClick={handleSave}
                                        />
                                        {savedDiagnosisMsg === "" && <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 scale-0 group-hover:scale-100 transition-all origin-bottom bg-[var(--color-primary)] border border-white/20 text-white text-[10px] px-2 py-1 rounded shadow-xl pointer-events-none whitespace-nowrap">
                                            Save Diagnosis
                                        </span>}
                                        {savedDiagnosisMsg !== "" && <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 scale-140 transition-all origin-bottom bg-[var(--color-primary)] border border-white/20 text-white text-[10px] px-2 py-1 rounded shadow-xl pointer-events-none whitespace-nowrap">
                                            {savedDiagnosisMsg}
                                        </span>}
                                    </div>
                                </div>

                                <div className='flex items-center w-full justify-center xs:w-fit xs:justify-start space-x-2 gap-3'>
                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full border whitespace-nowrap uppercase tracking-tighter ${diagnose ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                                        {diagnose ? 'Analysis Complete' : 'Awaiting Analysis'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex-1 min-h-[300px] md:min-h-[500px] rounded-2xl border-2 border-white/5 bg-[var(--color-secondary)]/50 shadow-inner p-6 md:p-8 text-gray-200">
                                {!diagnose && (
                                    <p className="text-gray-500 text-center text-lg">
                                        The diagnosis and treatment recommendations will appear here after analysis...
                                    </p>
                                )}

                                {diagnose && diagnose.type === "disease_found" && (
                                    <div className="space-y-6">

                                        <div className={`flex items-center gap-3 font-semibold text-lg ${diagnose.isHealthy ? "text-green-400" : "text-yellow-400"}`}>
                                            {diagnose.isHealthy ? "✅ PLANT HEALTHY" : "⚠️ DISEASE DETECTED"}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
                                            <p>
                                                <span className="text-gray-400">Crop:</span>{" "}
                                                <b>{diagnose.crop.toUpperCase()}</b>
                                            </p>

                                            <p>
                                                <span className="text-gray-400">Confidence:</span>{" "}
                                                <b>{diagnose.confidence.toFixed(2)}%</b>
                                            </p>

                                            {!diagnose.isHealthy && (
                                                <p className="sm:col-span-2">
                                                    <span className="text-gray-400">Disease:</span>{" "}
                                                    <b>{diagnose.disease}</b>
                                                </p>
                                            )}
                                        </div>

                                        {diagnose.isHealthy && (
                                            <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
                                                <p className="text-gray-300 leading-relaxed">
                                                    No disease was detected in your <b>{diagnose.crop}</b> plant.
                                                </p>

                                                <div className="mt-4">
                                                    <h4 className="flex items-center gap-2 text-green-300 font-semibold text-lg">
                                                        🌱 Good Farming Practices
                                                    </h4>
                                                    <ul className="mt-2 list-disc list-inside space-y-1">
                                                        <li>Continue regular monitoring</li>
                                                        <li>Maintain balanced nutrition</li>
                                                        <li>Ensure proper irrigation</li>
                                                        <li>Follow recommended crop spacing</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        )}

                                        {!diagnose.isHealthy && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-emerald-300 font-semibold text-lg">
                                                    🧪 About the disease
                                                </h4>
                                                <p className="mt-2 text-gray-300 leading-relaxed">
                                                    {diagnose.info?.description}
                                                </p>
                                            </div>
                                        )}

                                        {!diagnose.isHealthy && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-green-300 font-semibold text-lg">
                                                    🌿 Treatment (What to do now)
                                                </h4>
                                                <ul className="mt-2 list-disc list-inside space-y-1">
                                                    {diagnose.info?.treatment?.map((t, i) => (
                                                        <li key={i}>{t}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {!diagnose.isHealthy && (
                                            <div>
                                                <h4 className="flex items-center gap-2 text-blue-300 font-semibold text-lg">
                                                    🛡️ Prevention (Avoid next time)
                                                </h4>
                                                <ul className="mt-2 list-disc list-inside space-y-1">
                                                    {diagnose.info?.prevention?.map((p, i) => (
                                                        <li key={i}>{p}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                    </div>
                                )}

                                {diagnose && diagnose.type === "mismatch" && (
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3 font-semibold text-lg text-red-400">
                                            ⚠️ CROP MISMATCH
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
                                            <p>
                                                <span className="text-gray-400">Selected Crop:</span>{" "}
                                                <b>{diagnose.selectedCrop.toUpperCase()}</b>
                                            </p>

                                            <p>
                                                <span className="text-gray-400">Detected Crop:</span>{" "}
                                                <b className="text-[var(--color-accent)]">{diagnose.predictedCrop.toUpperCase()}</b>
                                            </p>

                                            <p className="sm:col-span-2">
                                                <span className="text-gray-400">Confidence:</span>{" "}
                                                <b>{diagnose.confidence.toFixed(2)}%</b>
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                                            <h4 className="flex items-center gap-2 text-red-400 font-semibold text-lg">
                                                ❌ Analysis Warning
                                            </h4>
                                            <p className="mt-2 text-gray-300 leading-relaxed">
                                                The uploaded image does not match the selected crop. Our system identifies this plant as <b>{diagnose.predictedCrop}</b>.
                                            </p>
                                            <div className="mt-4">
                                                <h4 className="flex items-center gap-2 text-gray-300 font-semibold">
                                                    💡 Recommendation
                                                </h4>
                                                <p className="text-sm text-gray-400 mt-1">
                                                    Please select the correct crop from the dropdown menu and re-run the analysis to get accurate health data.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>


                        </div>
                    </div>
                </main>
            </section>

            <footer className="py-5 text-center bg-[var(--color-secondary)] text-gray-400 border-t border-white/10">
                <p>&copy; {new Date().getFullYear()} Desisify. All rights reserved.</p>
            </footer>
        </>
    );
}
