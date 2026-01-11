'use client'

import Contact from "@/components/Contact";
import { Footer } from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { userContext } from "@/Provider/UserProvider";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useContext, useEffect } from "react";
import { Activity, ArrowRight, CheckCircle, Cloud, Layers, ShoppingBag } from "react-feather";

export default function HomePage() {

    const { isAuthenticate } = useContext(userContext)
    const router = useRouter();

    const scrollOrNot = useSearchParams();

    useEffect(() => {
        if (scrollOrNot.get("scrollTo") === "contact") {
            document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        }
        if (scrollOrNot.get("scrollTo") === "features") {
            document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
        }
    }, [])


    const checkuser = (tab) => {
        if (!isAuthenticate) {
            router.push("/auth/login");
        }
        else {
            router.push(`/${tab}`);
        }
    }


    return (
        <>
            <Navbar />
            <section id="home" className="relative bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] text-white py-20 md:py-32 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center">
                        <div className="md:w-1/2 mb-10 md:mb-0">
                            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">AI-Powered Plant Disease Detection for Healthier Crops</h1>
                            <p className="text-lg md:text-xl mb-8 opacity-90">Identify crop diseases, analyze soil health, check weather, and find nearby government markets using Agro AI</p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <a onClick={(e) => { checkuser("diagnose") }} className="cursor-pointer flex items-center justify-center bg-[var(--color-accent)] hover:bg-yellow-600 text-[var(--color-primary)] font-semibold py-3 px-8 rounded-lg transition duration-300 text-center">Get Started</a>
                                <Link href="/about" className="border-2 border-white hover:bg-white hover:text-[var(--color-primary)] font-semibold py-3 px-8 rounded-lg transition duration-300 text-center">Learn More</Link>
                            </div>
                        </div>
                        <div className="md:w-1/2 flex justify-center">
                            <img src="/homeImg.webp" alt="Happy farmer with crops" className="rounded-xl shadow-2xl max-w-md w-full" />
                        </div>
                    </div>
                </div>
            </section>

            <section id="features" className="py-16 px-4">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-4 text-[var(--color-primary)]">Our Powerful Features</h2>
                    <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">Agro AI provides comprehensive solutions to help farmers make data-driven decisions for better crop yield and profitability.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {/* overflow-hidden */}
                        <div data-aos="fade-right" data-aos-delay="400" suppressHydrationWarning>
                            <div className="bg-white rounded-xl shadow-md  hover:shadow-lg transition duration-300">
                                <div className="card p-6 h-[310px] relative">
                                    <div className="bg-[var(--color-primary)]/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                                        <Activity className="text-[var(--color-primary)] w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-3 text-[var(--color-primary)]">Crop Disease Diagnosis</h3>
                                    <p className="text-gray-600 mb-4">AI image analysis to detect crop diseases early and suggest treatments.</p>
                                    <a onClick={(e) => { checkuser("diagnose") }} className="cursor-pointer absolute bottom-6 text-[var(--color-green)] font-medium flex items-center gap-2 hover:text-[var(--color-green-hover)]">
                                        Get Started
                                        <ArrowRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div data-aos="fade-right" data-aos-delay="300" suppressHydrationWarning>
                            <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
                                <div className="card p-6 h-[310px] relative">
                                    <div className="bg-[var(--color-primary)]/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                                        <ShoppingBag className="text-[var(--color-primary)] w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-3 text-[var(--color-primary)]">Market & MSP Prices</h3>
                                    <p className="text-gray-600 mb-4">Find nearby mandis and view MSP prices set by the government.</p>
                                    <a onClick={(e) => { checkuser("market") }} className="cursor-pointer absolute text-[var(--color-green)] bottom-6 font-medium flex items-center gap-2 hover:text-[var(--color-green-hover)]">
                                        Get Started
                                        <ArrowRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div data-aos="fade-right" data-aos-delay="200" suppressHydrationWarning>
                            <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
                                <div className="card p-6 h-[310px] relative">
                                    <div className="bg-[var(--color-primary)]/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                                        <Cloud className="text-[var(--color-primary)] w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-3 text-[var(--color-primary)]">Weather Forecast</h3>
                                    <p className="text-gray-600 mb-4">Accurate weather predictions including rainfall, temperature, and humidity.</p>
                                    <a onClick={(e) => { checkuser("weather") }} className="cursor-pointer absolute text-[var(--color-green)] bottom-6 font-medium flex items-center gap-2 hover:text-[var(--color-green-hover)]">
                                        Get Started
                                        <ArrowRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div data-aos="fade-right" data-aos-delay="100" suppressHydrationWarning>
                            <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition duration-300">
                                <div className="card p-6 h-[310px] relative">
                                    <div className="bg-[var(--color-primary)]/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                                        <Layers className="text-[var(--color-primary)] w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-3 text-[var(--color-primary)]">Soil Analysis</h3>
                                    <p className="text-gray-600 mb-4">Analyze soil properties like pH and moisture to suggest suitable crops.</p>
                                    <a onClick={(e) => { checkuser("soil") }} className="cursor-pointer absolute text-[var(--color-green)] bottom-6 font-medium flex items-center gap-2 hover:text-[var(--color-green-hover)]">
                                        Get Started
                                        <ArrowRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            <section className="py-22 px-4 bg-[var(--color-primary)]/5">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        <div className="md:w-1/2">
                            <img src="/whyChooseImg.avif" alt="Farmer using smartphone" className="rounded-xl shadow-lg w-full" />
                        </div>
                        <div className="md:w-1/2">
                            <h2 className="text-3xl font-bold mb-6 text-[var(--color-primary)]">Why Choose Agro AI ?</h2>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3">
                                    <CheckCircle className="text-[var(--color-accent)] w-6 h-6 mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold text-lg">Early Disease Detection</h3>
                                        <p className="text-gray-600">Identify crop diseases before they spread and cause significant damage.</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle className="text-[var(--color-accent)] w-6 h-6 mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold text-lg">Increased Crop Yield</h3>
                                        <p className="text-gray-600">Optimize your farming practices based on data-driven recommendations.</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle className="text-[var(--color-accent)] w-6 h-6 mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold text-lg">Farmer-Friendly Interface</h3>
                                        <p className="text-gray-600">Simple, intuitive design that works even in low-connectivity areas.</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle className="text-[var(--color-accent)] w-6 h-6 mt-1 flex-shrink-0" />
                                    <div>
                                        <h3 className="font-semibold text-lg">Verified Market Prices</h3>
                                        <p className="text-gray-600">Access government-verified MSP prices to get fair value for your produce.</p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <Contact />
            <Footer />
        </>
    );
}
