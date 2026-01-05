"use client";

import React, { useContext, useEffect, useRef, useState } from 'react';
import Navbar from "@/components/Navbar";
import { TrendingUp, MapPin, MessageCircle, Info, Filter, Activity, Calendar, Heart } from 'react-feather';
import { ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area } from 'recharts';
import { getMandiStatus, MakeXAxisofTrend } from '@/utils/MarketPageCalulations';
import { fetchLocation, sortMandis } from '@/services/MarketServices';
import { generateMarketAdvice } from '@/utils/AdviseGenerator';
import { CropAdviceSkeleton, CropGridSkeleton, MandiSkeleton } from '@/utils/LoadingSkeletons';
import { userContext } from '@/Provider/UserProvider';


export default function MarketMSP() {
    const { user } = useContext(userContext);
    const [AllMandiData, setAllMandiData] = useState([]);
    const [ALLCrops, setALLCrops] = useState([]);
    const [location, setLocation] = useState({});
    const [selectedCrop, setSelectedCrop] = useState({});
    const [selectedMandi, setSelectedMandi] = useState({});
    const [showFilters, setShowFilters] = useState(false);
    const [showAllCrop, setShowAllCrop] = useState(false);
    const [showAllMandi, setShowAllMandi] = useState(false);
    const [CurrentCropNews, setCurrentCropNews] = useState({});
    const [filter, setFilter] = useState("Nearest Mandi");
    const [trends, setTrends] = useState([]);
    const [rawMandis, setRawMandis] = useState([]);
    const [mandis, setMandis] = useState([]);
    const [MSP, setMSP] = useState({});
    const [favouriteCrops, setFavouriteCrops] = useState([]);

    const [mandiLoading, setMandiLoading] = useState(true);
    const [cropLoading, setCropLoading] = useState(true);
    const [adviseLoading, setAdviseLoading] = useState(true);

    // For Maintaing Caches Until Reload
    const mandiCache = useRef(new Map());
    const trendCache = useRef(new Map());
    const adviceCache = useRef(new Map());



    useEffect(() => {
        if (user?.favourites_crops.length > 0) {
            setFavouriteCrops(user?.favourites_crops);
        }
    }, [user]);

    useEffect(() => {
        async function init() {
            const cropsRes = await fetch("/api/cropdetail", { method: "POST" });
            const cropsData = await cropsRes.json();
            setALLCrops(cropsData.cropDB);
            setSelectedCrop(cropsData.cropDB[0]);
            setCropLoading(false);

            const loc = await fetchLocation();
            setLocation(loc);

            await loadMarket(loc, cropsData.cropDB[0]);
        }
        init();
    }, []);

    async function loadMarket(loc, crop) {
        const key = `${loc.lat}_${loc.lng}_${crop._id}`;

        if (mandiCache.current.has(key)) {
            const cached = mandiCache.current.get(key);
            setMSP(cached.MSP);
            setAllMandiData(cached.MandiData);
            setRawMandis(cached.rawMandis);
            setMandiLoading(false);
            return;
        }

        setMandiLoading(true);

        const res = await fetch("/api/market", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ location: loc, cropId: crop._id })
        });

        const data = await res.json();
        const mandiData = makeMandis(data.data.MandiData);

        mandiCache.current.set(key, {
            MSP: data.data.MSPData,
            MandiData: data.data.MandiData,
            rawMandis: mandiData
        });

        setMSP(data.data.MSPData);
        setAllMandiData(data.data.MandiData);
        setRawMandis(mandiData);
        setMandiLoading(false);
    }

    useEffect(() => {
        if (!rawMandis.length) return;
        const sorted = sortMandis(rawMandis, filter);
        setMandis(sorted);
        setSelectedMandi(sorted[0] || {});
        const Trend = AllMandiData.find(item => item.mandiId === sorted[0]?.id);
        setTrends(MakeXAxisofTrend(Trend?.trend || []));
    }, [rawMandis, filter]);

    useEffect(() => {
        if (!selectedMandi?.id || !selectedCrop?._id || !MSP?.MSPprice) return;

        const key = `${selectedCrop._id}_${selectedMandi.id}`;

        if (adviceCache.current.has(key)) {
            setCurrentCropNews(adviceCache.current.get(key));
            setAdviseLoading(false);
            return;
        }

        setAdviseLoading(true);

        const Trend = AllMandiData.find(m => m.mandiId === selectedMandi.id);
        const advice = generateMarketAdvice(
            selectedCrop,
            selectedMandi,
            MSP.MSPprice,
            Trend?.trend || []
        );

        adviceCache.current.set(key, advice);
        setCurrentCropNews(advice);
        setAdviseLoading(false);
    }, [selectedMandi, selectedCrop, MSP, AllMandiData]);

    const fetchSelectedCropDetail = async (crop) => {
        if (selectedCrop?._id === crop._id) return;
        setSelectedCrop(crop);
        await loadMarket(location, crop);
    };

    const FetchSelectedMandi = async (mandi) => {
        if (selectedMandi?.id === mandi.id) return;

        const key = `${selectedCrop._id}_${mandi.id}`;

        if (trendCache.current.has(key)) {
            setTrends(trendCache.current.get(key));
            setSelectedMandi(mandi);
            return;
        }

        const res = await fetch("/api/market/trends", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mandiId: mandi.id, cropId: selectedCrop._id })
        });

        const data = await res.json();
        const trend = MakeXAxisofTrend(data.data || []);
        trendCache.current.set(key, trend);

        setTrends(trend);
        setSelectedMandi(mandi);
    };

    const makeMandis = (mandis) =>
        mandis.map(item => ({
            id: item.mandiId,
            name: item.mandiName,
            state: item.mandiState,
            district: item.mandiDistrict,
            price: Number(item.price),
            distance: item.distance
        }));


    const isFavourite = (cropId) => {
        return favouriteCrops.includes(cropId);
    };

    const toogleFavourite = async (cropId, e) => {
        e.stopPropagation();
        if (!user) {
            console.error("Please login to add to favourite");
            return;
        }
        await sendFavouriteToServer(user._id, cropId);
    };

    const sendFavouriteToServer = async (userId, cropId) => {
        try {
            const res = await fetch("/api/user/favourites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, cropId })
            })
            const data = await res.json();
            if (data.success) {
                setFavouriteCrops(data?.favourites);
            }
            else if (data.error) {
                console.log(data.error);
            }
        } catch (error) {
            console.log("Server Failed");
        }
    }

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-[var(--color-secondary)] text-white font-poppins flex flex-col">
                <main className="container mx-auto px-4 py-6 md:py-8 max-w-7xl flex-grow">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--color-accent)] mb-2">Market Intelligence</h1>
                            <p className="text-gray-400 text-sm md:text-base">Real-time mandi prices, MSP trends, and crops selling advice.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs md:text-sm text-gray-400 flex items-center gap-2">
                                <Calendar className="w-3 h-3 md:w-4 md:h-4" /> {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-12">
                        <div className="lg:col-span-1 space-y-6">
                            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] p-4 sm:p-6 shadow-xl border border-white/10 group hover:border-[var(--color-accent)]/30 transition-all">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)]/5 rounded-full blur-2xl -mr-16 -mt-16 transition-all group-hover:bg-[var(--color-accent)]/10"></div>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)] mb-2 bg-[var(--color-accent)]/10 px-2 py-1 rounded w-fit">Crop Advice</p>
                                        <Info className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer" />
                                    </div>
                                    {
                                        adviseLoading ?
                                            <CropAdviceSkeleton />
                                            :
                                            <>
                                                <h2 className="text-lg md:text-xl font-bold leading-tight mb-4">{CurrentCropNews?.message}</h2>
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${CurrentCropNews?.status === 'green' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                                        CurrentCropNews?.status === 'yellow' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                                                            'bg-red-500/20 text-red-400 border border-red-500/30'
                                                        }`}>
                                                        {
                                                            CurrentCropNews?.status === 'green' ?
                                                                <>
                                                                    <TrendingUp size={16} />
                                                                    <span>{CurrentCropNews?.tag}</span>
                                                                </>
                                                                : CurrentCropNews?.status === 'red' ?
                                                                    <>
                                                                        <TrendingUp size={16} className='rotate-180' /> <span>{CurrentCropNews?.tag}</span>
                                                                    </>
                                                                    :
                                                                    <><span>{CurrentCropNews?.tag}</span></>
                                                        }
                                                    </div>
                                                </div>
                                            </>
                                    }
                                </div>
                            </div>

                            <div className="bg-[var(--color-primary)] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-lg">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold flex items-center gap-2">
                                        <Filter className="w-4 h-4 text-[var(--color-accent)]" /> Select Crop
                                    </h3>
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className="text-xs cursor-pointer text-[var(--color-accent)] hover:underline"
                                    >
                                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                                    </button>
                                </div>

                                {showFilters && (
                                    <div className="mb-4 p-3 bg-[var(--color-secondary)]/50 rounded-xl border border-white/5 flex gap-2 flex-wrap">

                                        <span
                                            onClick={() => setFilter("Nearest Mandi")}
                                            className={`cursor-pointer px-3 py-1 rounded-full text-xs transition-all ${filter === "Nearest Mandi"
                                                ? "bg-[rgba(var(--color-accent-rgb),0.15)] text-[var(--color-accent)] border border-[var(--color-accent)/40] hover:bg-[var(--color-accent)] hover:text-black"
                                                : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10"
                                                }`}
                                        >
                                            Nearest Mandi
                                        </span>
                                        <span
                                            onClick={() => setFilter("Best Price")}
                                            className={`cursor-pointer px-3 py-1 rounded-full text-xs transition-all ${filter === "Best Price"
                                                ? "bg-[rgba(var(--color-accent-rgb),0.15)] text-[var(--color-accent)] border border-[rgba(var(--color-accent)/40)] hover:bg-[var(--color-accent)] hover:text-black"
                                                : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10"
                                                }`}
                                        >
                                            Best Price
                                        </span>

                                    </div>
                                )}

                                {
                                    cropLoading ?
                                        <CropGridSkeleton />
                                        :
                                        <div className="grid grid-cols-1 min-[381px]:grid-cols-2 gap-2 min-[381px]:gap-3">
                                            {
                                                (showAllCrop ? ALLCrops : ALLCrops?.slice(0, 8))?.map(crop => (
                                                    <button
                                                        key={crop?._id}
                                                        onClick={() => fetchSelectedCropDetail(crop)}
                                                        className={`relative h-[fit-content] flex flex-col items-center cursor-pointer justify-center p-3 md:p-4 rounded-xl border transition-all duration-200 ${selectedCrop?._id === crop?._id
                                                            ? 'bg-[var(--color-secondary)] border-[var(--color-accent)] shadow-[0_0_15px_rgba(255,215,0,0.1)]'
                                                            : 'bg-[var(--color-secondary)]/30 border-white/5 hover:border-white/20 hover:bg-[var(--color-secondary)]/50'
                                                            }`}>
                                                        <span className="text-2xl md:text-3xl mb-2 filter drop-shadow-md">
                                                            <img src={crop?.imageURL} alt="crop-icon" className="w-10 h-10 md:w-12 md:h-12" />
                                                        </span>
                                                        <span className={`text-xs font-semibold ${selectedCrop?._id === crop?._id ? 'text-[var(--color-accent)]' : 'text-gray-400'}`}>
                                                            {crop?.name}
                                                        </span>
                                                        <Heart onClick={(e) => toogleFavourite(crop?._id, e)} size={18} className={`stroke-red-500 absolute top-[5px] right-[10px] z-10 hover:scale-120 transition-all duration-200 ${isFavourite(crop?._id) ? 'fill-red-500' : ''}`} />
                                                    </button>
                                                ))
                                            }
                                        </div>
                                }
                                <button
                                    onClick={() => setShowAllCrop(!showAllCrop)}
                                    className="w-full mt-6 cursor-pointer text-xs text-[var(--color-accent)] hover:underline"
                                >
                                    {showAllCrop ? 'Show Less' : 'Show More'}
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-2 space-y-6 md:space-y-8">
                            <div className="bg-[var(--color-primary)] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-lg">
                                <div className="flex justify-between items-center mb-5">
                                    <div>
                                        <h3 className="text-lg md:text-xl font-bold flex items-center gap-2">
                                            <Activity className="w-5 h-5 text-[var(--color-accent)]" /> 7-Day Price Trend
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">Comparing daily average prices across nearby mandis</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-semibold text-gray-400">Current Rate</div>
                                        {
                                            selectedMandi?.price ?
                                                <>
                                                    <p className="text-xl md:text-2xl font-bold text-white">{selectedMandi?.price ? `₹${selectedMandi?.price}` : 'N/A'}</p>
                                                    <p className={`text-xs flex items-center justify-end gap-1 ${selectedMandi?.price >= MSP?.MSPprice ? 'text-green-400' : 'text-red-400'}`}>
                                                        {selectedMandi?.price > MSP?.MSPprice ? <TrendingUp size={12} /> : selectedMandi?.price < MSP?.MSPprice ? <TrendingUp size={12} className="rotate-180" /> : <TrendingUp size={12} />}
                                                        {Math.abs(((selectedMandi?.price - MSP?.MSPprice) / MSP?.MSPprice) * 100).toFixed(1)}%
                                                    </p>
                                                </> :
                                                <p className="text-lg md:text-xl font-bold text-white">N/A</p>
                                        }
                                    </div>
                                </div>

                                <div className="h-48 sm:h-64 w-full">
                                    {
                                        trends.length ?
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={trends || []}>
                                                    <defs>
                                                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.3} />
                                                            <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                                    <XAxis
                                                        dataKey="day"
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                                                        dy={10}
                                                    />
                                                    <YAxis
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                                                        domain={['dataMin - 50', 'dataMax + 50']}
                                                        dx={-10}
                                                    />
                                                    <Tooltip
                                                        contentStyle={{ backgroundColor: 'var(--color-secondary)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                                        itemStyle={{ color: 'var(--color-accent)' }}
                                                        labelStyle={{ color: '#9ca3af' }}
                                                    />
                                                    <Area
                                                        type="monotone"
                                                        dataKey="price"
                                                        stroke="var(--color-accent)"
                                                        strokeWidth={3}
                                                        fillOpacity={1}
                                                        fill="url(#colorPrice)"
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                            :

                                            <div className="h-[95%] w-full pb-10 flex items-center justify-center border-t border-b [border-top-style:dotted] [border-bottom-style:dotted] border-white/30">
                                                <div className="text-center space-y-2">
                                                    <span className="text-3xl">🌱</span>
                                                    <p className="text-sm font-semibold text-white/80">
                                                        No market history yet
                                                    </p>
                                                    <p className="text-xs text-white/50">
                                                        Check back after new prices are added
                                                    </p>
                                                </div>
                                            </div>
                                    }
                                </div>
                            </div>

                            <div>
                                <div className='flex justify-between items-center mb-2'>
                                    <h3 className="text-lg md:text-xl font-bold mb-4 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-red-400" /> Best Mandi Prices Nearby
                                    </h3>
                                    <button onClick={() => setShowAllMandi(!showAllMandi)} className="w-fit cursor-pointer text-sm text-[var(--color-accent)] hover:underline">{showAllMandi ? 'View Less' : 'View All'}</button>
                                </div>

                                {
                                    mandiLoading ? (
                                        <MandiSkeleton />
                                    ) :
                                        (
                                            <div className="grid md:grid-cols-2 gap-4">
                                                {
                                                    (showAllMandi ?
                                                        mandis : mandis.slice(0, 4))?.map((mandi, idx) => {

                                                            const status = getMandiStatus(mandi?.price, MSP?.MSPprice);

                                                            return (
                                                                <div onClick={() => FetchSelectedMandi(mandi)} key={idx} className={`p-4 md:p-5 rounded-xl cursor-pointer border transition-all group flex flex-col justify-between ${selectedMandi?.id === mandi.id ? "bg-[var(--color-primary)]/50 border-[var(--color-accent)]/30" : "bg-[var(--color-primary)] border-white/5 hover:border-[var(--color-accent)]/30 hover:bg-[var(--color-primary)]/80"}`}>
                                                                    <div className="flex justify-between items-start mb-2">
                                                                        <div>
                                                                            <h4 className={`font-bold text-base md:text-lg transition-colors ${selectedMandi?.id === mandi.id ? "text-[var(--color-accent)]" : "text-white"}`}>{mandi.name}</h4>
                                                                            <p className='flex items-center gap-1 text-white/70 text-xs md:text-sm'><MapPin className="w-3 h-3" />{mandi.state}, {mandi.district}</p>
                                                                            <p className="text-[10px] md:text-[12px] ml-[.5] text-gray-400 flex items-center gap-1">
                                                                                {mandi.distance} km
                                                                            </p>
                                                                        </div>
                                                                        <div className={`w-2 h-2 rounded-full ${status === 'green' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : status === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                                                                    </div>

                                                                    <div className="flex items-end justify-between mt-2 pt-3 border-t border-white/5">
                                                                        <div>
                                                                            <p className="text-[10px] md:text-xs text-gray-400 mb-0.5">Current Rate</p>
                                                                            <p className="text-lg md:text-xl font-bold text-white">{mandi.price ? "₹" + mandi.price + "/qtl" : "N/A"}</p>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">vs MSP {MSP?.MSPprice ? "₹" + MSP?.MSPprice : "N/A"}</p>
                                                                            {
                                                                                mandi.price ?
                                                                                    <div className={`text-xs md:text-sm font-bold flex items-center justify-end gap-1 ${mandi.price >= MSP?.MSPprice ? 'text-green-400' : 'text-red-400'}`}>
                                                                                        {mandi.price >= MSP?.MSPprice ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
                                                                                        {Math.abs(((mandi.price - MSP?.MSPprice) / MSP?.MSPprice) * 100).toFixed(1)}%
                                                                                    </div>
                                                                                    :
                                                                                    <div className="text-xs md:text-sm font-bold flex items-center justify-end gap-1 text-gray-400">N/A</div>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })
                                                }
                                            </div>
                                        )
                                }

                            </div>

                        </div>
                    </div>
                </main >

                <button className="fixed cursor-pointer bottom-4 right-4 md:bottom-8 md:right-8 bg-[var(--color-accent)] text-[var(--color-secondary)] p-3 md:p-4 rounded-full shadow-[0_4px_20px_rgba(255,215,0,0.3)] hover:scale-110 hover:shadow-[0_6px_25px_rgba(255,215,0,0.5)] transition-all z-50 flex items-center justify-center group active:scale-95">
                    <MessageCircle className="w-5 h-5 md:w-6 md:h-6 group-hover:rotate-12 transition-transform" />
                    <span className="absolute right-full mr-3 bg-white text-black text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Ask Market AI</span>
                </button>
            </div >
            <footer className="py-5 text-center bg-[var(--color-secondary)] text-gray-300 border-t border-white/10">
                <p>&copy; {new Date().getFullYear()} Diseasify. All rights reserved.</p>
            </footer>
        </>
    );
}