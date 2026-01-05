'use client'

import Navbar from '@/components/Navbar'
import React, { useState } from 'react'
import { Upload, FileText, Trash2, Camera } from 'react-feather';

export default function Page() {
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    const [src, setSrc] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSrc(URL.createObjectURL(file));
        }
    };

    const handleAnalyze = async () => {

        if (!src) {
            console.log("Please upload an image first");
            return;
        }
        setLoading(true);

        try {
            setTimeout(() => {
                setResult("Diagnosis: Early Blight detected.\n\nTreatment: Apply fungicides containing chlorothalonil or copper. Ensure proper spacing for air circulation and avoid overhead watering.");
                setLoading(false);
            }, 2000);
        } catch (error) {
            console.log(error);
        }
    }

    const handleClear = () => {
        setSrc(null);
        setResult("");
        setLoading(false);
    }

    return (
        <>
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
                                    {src ? (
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
                                    )}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                </label>
                            </div>
                            <div className='flex flex-col justify-center gap-3 items-center w-full max-w-md mx-auto'>
                                <button
                                    onClick={handleAnalyze}
                                    disabled={loading}
                                    className="cursor-pointer w-full bg-[var(--color-accent)] text-black py-3 px-4 rounded-[6px] font-semibold text-base md:text-lg hover:bg-[#e6c200] transition-all transform active:scale-[0.98] shadow-[0_0_20px_rgba(255,215,0,0.3)] disabled:opacity-50 disabled:cursor-not-allowed text-center"
                                >
                                    {loading ? "Analyzing..." : "Analyze Crop Health"}
                                </button>
                                <div className="flex flex-col gap-3 w-full">
                                    <div onClick={handleClear} className="cursor-pointer border-white/10 p-3 flex items-center justify-center rounded-[6px] bg-[var(--color-primary)] w-full hover:bg-[var(--color-primary)]/80 text-blue-400 hover:text-blue-300 transition-all border">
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
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 md:mb-6 gap-3">
                                <div className="flex items-center space-x-2">
                                    <FileText className="w-5 h-5 text-[var(--color-accent)]" />
                                    <h3 className="font-bold text-white text-lg md:text-xl">Diagnosis Result</h3>
                                </div>
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full border uppercase tracking-tighter ${result ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                                    {result ? 'Analysis Complete' : 'Awaiting Analysis'}
                                </span>
                            </div>
                            <div className="flex-1 min-h-[300px] md:min-h-[500px] rounded-2xl border-2 border-white/5 bg-[var(--color-secondary)]/50 shadow-inner overflow-hidden">
                                <textarea
                                    readOnly
                                    value={result}
                                    placeholder="The diagnosis and treatment recommendations will appear here after analysis..."
                                    className="w-full h-full p-6 md:p-8 bg-transparent resize-none focus:outline-none text-gray-200 text-base md:text-lg leading-relaxed font-medium placeholder:text-gray-600"
                                />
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
