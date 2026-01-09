'use client';

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Info, CheckCircle, AlertTriangle, Droplet, Wind, Layers } from "react-feather";

export default function SoilAnalysisPage() {
    const [mode, setMode] = useState("simple"); // "simple" or "advanced"
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    // Simple mode state
    const [simpleData, setSimpleData] = useState({
        pH: 6.5,
        nitrogen: "Medium",
        phosphorus: "Medium",
        potassium: "Medium",
        moisture: "Normal"
    });

    // Advanced mode state
    const [advancedData, setAdvancedData] = useState({
        pH: "",
        nitrogen: "",
        phosphorus: "",
        potassium: "",
        moisture: ""
    });

    const MAP = {
        nitrogen: { Low: 20, Medium: 40, High: 60 },
        phosphorus: { Low: 15, Medium: 30, High: 45 },
        potassium: { Low: 80, Medium: 120, High: 160 },
        moisture: { Dry: 30, Normal: 55, Wet: 75 }
    };


    async function handleSimpleSubmit() {
        setLoading(true);
        const payload = {
            pH: Number(simpleData.pH),
            nitrogen: MAP.nitrogen[simpleData.nitrogen],
            phosphorus: MAP.phosphorus[simpleData.phosphorus],
            potassium: MAP.potassium[simpleData.potassium],
            moisture: MAP.moisture[simpleData.moisture],
        };

        const res = await fetch("/api/soil/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        setResult(data);
        setLoading(false);
    }


    async function handleAdvancedSubmit() {
        if (!advancedData.pH) {
            alert("Please fill all fields");
            return;
        }

        setLoading(true);

        const res = await fetch("/api/soil/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                pH: parseFloat(advancedData.pH),
                nitrogen: Number(advancedData.nitrogen),
                phosphorus: Number(advancedData.phosphorus),
                potassium: Number(advancedData.potassium),
                moisture: Number(advancedData.moisture),
            }),
        });

        const data = await res.json();
        setResult(data);
        setLoading(false);
    }


    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-[var(--color-secondary)] text-white font-poppins flex flex-col">
                <main className="container mx-auto px-4 py-15 max-w-5xl flex-grow">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-bold text-[var(--color-accent)] mb-4">
                            Smart Soil Analysis
                        </h1>
                        <p className="text-gray-300 text-lg">
                            Get instant, crop and fertilizer recommendations based on your soil health/metrics.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 mb-12">
                        <div className="md:col-span-1 space-y-4" >
                            <div className="bg-[var(--color-primary)] p-1 rounded-xl flex mb-6 shadow-lg">
                                <button
                                    onClick={() => setMode("simple")}
                                    className={`cursor-pointer flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === "simple"
                                        ? "bg-[var(--color-accent)] text-[var(--color-secondary)] shadow-lg"
                                        : "text-gray-300 hover:text-white"
                                        }`}
                                >
                                    Simple Mode
                                </button>
                                <button
                                    onClick={() => setMode("advanced")}
                                    className={`cursor-pointer flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === "advanced"
                                        ? "bg-[var(--color-accent)] text-[var(--color-secondary)] shadow-lg"
                                        : "text-gray-300 hover:text-white"
                                        }`}
                                >
                                    Advanced Mode
                                </button>
                            </div>

                            <div className="bg-[var(--color-primary)] p-6 rounded-2xl border border-white/10 shadow-xl">
                                <div className="flex items-center gap-2 mb-6">
                                    <Layers className="text-[var(--color-accent)] w-5 h-5" />
                                    <h3 className="text-xl font-bold">Input Data</h3>
                                </div>

                                {
                                    mode === "simple" ? (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-sm text-gray-300 block mb-1">Soil pH (Approx)</label>
                                                <input
                                                    type="number" step="0.1"
                                                    value={simpleData.pH}
                                                    onChange={(e) => setSimpleData({ ...simpleData, pH: e.target.value })}
                                                    className="w-full cursor-pointer bg-[var(--color-secondary)] border border-white/10 rounded-lg p-3 focus:border-[var(--color-accent)] outline-none transition-colors"
                                                />
                                            </div>
                                            {["nitrogen", "phosphorus", "potassium"].map((key) => (
                                                <div key={key}>
                                                    <label className="text-sm text-gray-300 block mb-1 capitalize">{key} Level</label>
                                                    <select
                                                        value={simpleData[key]}
                                                        onChange={(e) => setSimpleData({ ...simpleData, [key]: e.target.value })}
                                                        className="w-full cursor-pointer bg-[var(--color-secondary)] border border-white/10 rounded-lg p-3 focus:border-[var(--color-accent)] outline-none transition-colors"
                                                    >
                                                        <option>Low</option>
                                                        <option>Medium</option>
                                                        <option>High</option>
                                                    </select>
                                                </div>
                                            ))}
                                            <div>
                                                <label className="text-sm text-gray-300 block mb-1">Moisture</label>
                                                <select
                                                    value={simpleData.moisture}
                                                    onChange={(e) => setSimpleData({ ...simpleData, moisture: e.target.value })}
                                                    className="w-full cursor-pointer bg-[var(--color-secondary)] border border-white/10 rounded-lg p-3 focus:border-[var(--color-accent)] outline-none transition-colors"
                                                >
                                                    <option>Dry</option>
                                                    <option>Normal</option>
                                                    <option>Wet</option>
                                                </select>
                                            </div>
                                            <button
                                                onClick={handleSimpleSubmit}
                                                disabled={loading}
                                                className="w-full cursor-pointer bg-[var(--color-accent)] text-[var(--color-secondary)] hover:opacity-90 py-3 rounded-lg font-bold shadow-lg shadow-black/20 transition-all active:scale-95 disabled:opacity-50"
                                            >
                                                {loading ? "Analyzing..." : "Analyze Soil"}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <p className="text-xs text-gray-300 mb-4 bg-white/5 p-2 rounded">
                                                Enter values from your soil health card.
                                            </p>
                                            {["pH", "nitrogen", "phosphorus", "potassium", "moisture"].map((key) => (
                                                <div key={key}>
                                                    <label className="text-sm text-gray-300 block mb-1 capitalize">{key} {key === 'pH' ? '' : '(kg/ha)'}</label>
                                                    <input
                                                        type="number"
                                                        value={advancedData[key]}
                                                        onChange={(e) => setAdvancedData({ ...advancedData, [key]: e.target.value })}
                                                        placeholder={`Enter ${key}`}
                                                        className="w-full bg-[var(--color-secondary)] border border-white/10 rounded-lg p-3 focus:border-[var(--color-accent)] outline-none transition-colors"
                                                    />
                                                </div>
                                            ))}
                                            <button
                                                onClick={handleAdvancedSubmit}
                                                disabled={loading}
                                                className="w-full cursor-pointer bg-[var(--color-accent)] text-[var(--color-secondary)] hover:opacity-90 py-3 rounded-lg font-bold shadow-lg shadow-black/20 transition-all active:scale-95 disabled:opacity-50"
                                            >
                                                {loading ? "Analyzing..." : "Analyze Exact Data"}
                                            </button>
                                        </div>
                                    )
                                }
                            </div>
                        </div>

                        {/* Results Section */}
                        <div className="md:col-span-2">
                            {loading ?
                                (
                                    <div className="h-full flex flex-col items-center justify-center p-12 bg-[var(--color-primary)]/50 rounded-2xl border border-dashed border-white/10 backdrop-blur-sm">
                                        <div className="w-16 h-16 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_15px_var(--color-accent)]/50"></div>
                                        <p className="text-gray-300 animate-pulse font-medium tracking-wide">Analysing Soil Profile...</p>
                                    </div>
                                ) : result ?
                                    (
                                        <div className="space-y-6 h-full flex flex-col">
                                            <div className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] p-8 rounded-2xl border border-white/10 shadow-xl relative overflow-hidden group">
                                                <div className={`absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)]/10 rounded-full blur-3xl -mr-16 -mt-16 transition-all group-hover:bg-[var(--color-accent)]/20`}></div>

                                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 relative z-10">
                                                    <div>
                                                        <h3 className="text-gray-400 font-medium mb-1 flex items-center gap-2">
                                                            <Layers className="w-4 h-4" /> Soil Health Status
                                                        </h3>
                                                        <div className="flex items-center gap-3">
                                                            <span className={`text-5xl font-bold tracking-tight ${result.statusColor} drop-shadow-sm`}>{result.soilStatus}</span>
                                                            {
                                                                result.soilStatus === 'Healthy' ?
                                                                    <CheckCircle className="mt-2 text-[var(--color-accent)] w-8 h-8 filter drop-shadow-lg" /> :
                                                                    <AlertTriangle className="mt-2 text-yellow-500 w-8 h-8 filter drop-shadow-lg" />
                                                            }
                                                        </div>
                                                    </div>
                                                    <div className="mt-4 md:mt-0 bg-white/5 px-4 py-2 rounded-lg border border-white/5 backdrop-blur-sm">
                                                        <span className="text-sm text-gray-300">Analysis Confidence: <span className="text-[var(--color-accent)] font-bold">{result?.confidence || 0}%</span></span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
                                                    <div className="bg-[var(--color-secondary)]/50 p-4 rounded-xl border border-white/5 hover:border-[var(--color-accent)]/30 transition-colors">
                                                        <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">pH Level</span>
                                                        <span className="text-2xl font-mono text-white font-semibold">{result?.metrics?.pH}</span>
                                                        <div className="w-full bg-gray-700 h-1 mt-2 rounded-full overflow-hidden">
                                                            <div className="h-full bg-[var(--color-accent)]" style={{ width: `${(result?.metrics?.pH / 14) * 100}%` }}></div>
                                                        </div>
                                                    </div>
                                                    {['nitrogen', 'phosphorus', 'potassium'].map((nutrient, idx) => (
                                                        <div key={nutrient} className="bg-[var(--color-secondary)]/50 p-4 rounded-xl border border-white/5 hover:border-[var(--color-accent)]/30 transition-colors">
                                                            <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">{nutrient.charAt(0)} (kg/ha)</span>
                                                            <span className="text-2xl font-mono text-white font-semibold">{Math.round(result?.metrics?.[nutrient])}</span>
                                                            <div className="w-full bg-gray-700 h-1 mt-2 rounded-full overflow-hidden">
                                                                <div className={`h-full ${idx === 0 ? 'bg-blue-400' : idx === 1 ? 'bg-orange-400' : 'bg-purple-400'}`} style={{ width: '60%' }}></div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="bg-[var(--color-primary)] p-6 rounded-2xl border border-white/10 shadow-lg">
                                                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white">
                                                    <div className="p-2 bg-[var(--color-accent)]/10 rounded-lg">
                                                        <Info className="text-[var(--color-accent)] w-5 h-5" />
                                                    </div>
                                                    Recommended Crops
                                                </h3>
                                                <div className="flex flex-wrap gap-3">
                                                    {
                                                        result?.error ?
                                                            <div className="text-red-400 text-md font-medium">{result?.error}</div>
                                                            :
                                                            result?.crops?.map((crop, idx) => (
                                                                <div key={idx} className="group flex items-center gap-2 bg-[var(--color-secondary)] hover:bg-[var(--color-accent)] hover:text-[var(--color-secondary)] text-gray-200 border border-white/10 px-5 py-3 rounded-xl transition-all duration-300 cursor-default shadow-sm">
                                                                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] group-hover:bg-[var(--color-secondary)]"></span>
                                                                    <span className="font-medium">{crop}</span>
                                                                </div>
                                                            ))
                                                    }
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-6 flex-grow">
                                                <div className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col">
                                                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-blue-300">
                                                        <div className="p-2 bg-blue-500/10 rounded-lg">
                                                            <Droplet className="text-blue-400 w-5 h-5" />
                                                        </div>
                                                        Fertilizer Schedule
                                                    </h3>
                                                    <ul className="space-y-3 flex-grow">
                                                        {result?.fertilizers?.map((fert, idx) => (
                                                            <li key={idx} className="flex items-start gap-3 text-gray-300 bg-[var(--color-secondary)]/30 p-3 rounded-lg border border-white/5">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0"></span>
                                                                <span className="text-sm leading-relaxed">{fert}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div className="bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col">
                                                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-yellow-300">
                                                        <div className="p-2 bg-yellow-500/10 rounded-lg">
                                                            <Wind className="text-yellow-400 w-5 h-5" />
                                                        </div>
                                                        Expert Advisory
                                                    </h3>
                                                    {result?.advisories?.length > 0 ? (
                                                        <ul className="space-y-3 flex-grow">
                                                            {result?.advisories?.map((adv, idx) => (
                                                                <li key={idx} className="flex items-start gap-3 text-gray-300 bg-[var(--color-secondary)]/30 p-3 rounded-lg border border-white/5">
                                                                    <div className="p-1 bg-yellow-400/20 rounded mt-0.5">
                                                                        <AlertTriangle className="w-3 h-3 text-yellow-500" />
                                                                    </div>
                                                                    <span className="text-sm leading-relaxed">{adv}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <div className="flex-grow flex items-center justify-center p-4 bg-green-500/5 rounded-xl border border-green-500/10">
                                                            <p className="text-green-400 text-sm flex items-center gap-2">
                                                                <CheckCircle className="w-4 h-4" /> No specific warnings. Good to go!
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center p-12 bg-[var(--color-primary)]/20 rounded-3xl border border-dashed border-white/10 text-center hover:bg-[var(--color-primary)]/30 transition-all">
                                            <div className="bg-[var(--color-secondary)] p-6 rounded-full mb-6 ring-4 ring-white/5">
                                                <Layers className="w-16 h-16 text-[var(--color-accent)] opacity-80" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white mb-3">Ready to Analyze</h3>
                                            <p className="text-gray-400 max-w-sm text-lg leading-relaxed">
                                                Select a mode on the left and enter your soil metrics to receive detailed farming insights.
                                            </p>
                                        </div>
                                    )}
                        </div>
                    </div>
                </main>

            </div>
            <footer className="py-5 text-center bg-[var(--color-secondary)] text-gray-300 border-t border-white/10">
                <p>&copy; {new Date().getFullYear()} Desisify. All rights reserved.</p>
            </footer>
        </>
    );
}
