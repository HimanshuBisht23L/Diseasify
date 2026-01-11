'use client';

import React, { useContext, useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { userContext } from '@/Provider/UserProvider';
import { Sun, Wind, Droplet, TrendingUp, TrendingDown, AlertCircle, ArrowRight, Activity, MapPin, CheckCircle, Trash2 } from 'react-feather';
import Link from 'next/link';
import { fetchLocation } from '@/services/MarketServices';
import { GetDashboardCropScan, GetDashboardFavCrop, GetDashboardTask, GetDashboardWeather } from '@/lib/Server/DashboardData';
import WeatherIcon from '@/utils/WeatherIcons';
import { CropScansSkeleton, FavouriteCropsSkeleton, TaskListSkeleton, WeatherSkeleton } from '@/utils/LoadingSkeletons';
import { useRouter } from 'next/navigation';



export default function DashboardPage() {
    const { user } = useContext(userContext);
    const router = useRouter();
    const displayName = user?.name ? user.name.split(' ')[0] : "Farmer";
    const [weatherData, setWeatherData] = useState(null);
    const [favCropData, setFavCropData] = useState(null);
    const [location, setLocation] = useState(null);
    const [taskData, setTaskData] = useState(null);
    const [taskLoading, setTaskLoading] = useState(false);
    const [weatherLoading, setWeatherLoading] = useState(false);
    const [favLoading, setFavLoading] = useState(false);
    const [cropScanLoading, setCropScanLoading] = useState(false);
    const [cropScanData, setCropScanData] = useState(null);


    async function fetchTasks() {
        setTaskLoading(true);
        const taskData = await GetDashboardTask();
        const statusOrder = {
            pending: 0,
            completed: 1
        };
        const sortedTasks = (taskData?.tasks || []).sort((a, b) => {
            const DateDiff = new Date(b?.task_date) - new Date(a?.task_date);
            if (DateDiff !== 0) return DateDiff;
            return statusOrder[a.task_status] - statusOrder[b.task_status];
        });

        setTaskData(sortedTasks);
        setTaskLoading(false);
    }

    async function fetchFav() {
        setFavLoading(true)
        setTaskLoading(true)
        setCropScanLoading(true);
        const cropData = await GetDashboardFavCrop(user?._id, location);
        setFavCropData(cropData?.favourite_crops);
        setFavLoading(false)
        fetchTasks();
    }


    async function fetchCropScan() {
        const cropScanData = await GetDashboardCropScan();
        setCropScanData(cropScanData?.scans);
        setCropScanLoading(false);
    }


    useEffect(() => {
        if (user && location) {
            fetchFav();
            fetchCropScan();
        }
    }, [user, location])


    useEffect(() => {
        async function fetchWeather() {
            setTaskLoading(true)
            setFavLoading(true)
            setWeatherLoading(true);
            const location = await fetchLocation();
            setLocation(location);
            const WeatherData = await GetDashboardWeather(location);
            setWeatherData(WeatherData);
            setWeatherLoading(false);
        }
        fetchWeather();
    }, [])


    const taskCompleted = async (taskId) => {
        try {
            setTaskLoading(true);
            const res = await fetch(`/api/user/tasks/complete/${taskId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await res.json();

            if (data?.success) {
                await fetchTasks();
            }

        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };


    const DisplayScan = async (scanId) => {
        router.push(`/diagnose?scanId=${scanId}`);
    }

    const DeleteScan = async (scanId, e) => {
        e.preventDefault();
        e.stopPropagation();

        setCropScanLoading(true);

        try {
            const res = await fetch(`/api/user/scans/${scanId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await res.json();

            console.log(data)
            if (data?.success) {
                console.log(data?.message)
                await fetchCropScan();
            }

        } catch (error) {
            console.error('Error deleting scan:', error);
        }
    };


    return (

        <>
            <Navbar />
            <div className="flex flex-col min-h-screen bg-[var(--color-secondary)] font-poppins text-white pb-10">
                <main className="flex-grow max-w-7xl mx-auto px-4 py-6 md:py-8 w-full">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 md:mb-10 gap-4">
                        <div>
                            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">
                                Welcome back, <span className="text-[var(--color-accent)]">{displayName}</span>
                            </h1>
                            <p className="text-gray-400 text-sm md:text-lg">Here's what's happening on your farm today.</p>
                        </div>
                        <div className="flex items-center gap-2 bg-[var(--color-primary)] px-3 py-2 md:px-5 md:py-2.5 rounded-full border border-white/10 shadow-lg hover:border-[var(--color-accent)]/50 transition-colors cursor-default">
                            <MapPin className="w-4 h-4 text-[var(--color-accent)]" />
                            <span className="text-xs md:text-sm font-medium tracking-wide">{weatherData?.weatherData?.cityName}, {weatherData?.weatherData?.country}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-8">
                        {
                            weatherLoading ? <WeatherSkeleton />
                                :
                                <div className="lg:col-span-2 relative group">
                                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-accent)] to-green-600 rounded-3xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>

                                    <div className="relative bg-[var(--color-primary)] rounded-3xl p-5 md:p-8 border border-white/10 shadow-2xl overflow-hidden h-full flex flex-col justify-between z-10">
                                        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--color-accent)]/10 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none"></div>

                                        <div className="flex justify-between items-start mb-6 md:mb-8 relative">
                                            <div>
                                                <h2 className="text-xl md:text-3xl font-bold text-white flex items-center gap-3 mb-1">
                                                    {
                                                        (weatherData?.weatherData?.icon) ?
                                                            <WeatherIcon icon={weatherData?.weatherData?.icon} size={32} />
                                                            :
                                                            <Sun className="w-6 h-6 text-[var(--color-accent)]" />
                                                    }
                                                    Field Conditions
                                                </h2>
                                                <p className="text-gray-400 text-sm md:text-base">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                                            </div>
                                            <Link href="/weather" className="pl-3 px-2 py-1 sm:px-2 md:px-4 md:py-1.5 rounded-full text-[8px] sm:text-[10px] text-wrap md:text-xs font-bold bg-white/5 hover:bg-white/10 text-[var(--color-accent)] border border-white/10 transition-all">
                                                View Forecast
                                            </Link>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-end">
                                            <div>
                                                <div className="flex items-center gap-4 mb-4">
                                                    <span className="text-3xl sm:text-5xl md:text-6xl font-bold text-white">{weatherData?.weatherData?.temp}°C</span>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm sm:text-2xl md:text-2xl text-[var(--color-accent)] font-medium">{weatherData?.weatherData?.condition}</span>
                                                        <span className="text-[10px] sm:text-[12px] md:text-[12px] text-gray-400">Feels like {weatherData?.weatherData?.temp_Max}°C</span>
                                                    </div>
                                                </div>
                                                <div className="flex gap-4 md:gap-6">
                                                    <div className="flex items-center gap-2 text-gray-300 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                                                        <Droplet className="w-4 h-4 text-blue-400" />
                                                        <span className="text-[12px] font-medium">{weatherData?.weatherData?.humidity}%</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-300 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                                                        <Wind className="w-4 h-4 text-gray-400" />
                                                        <span className="text-[12px] font-medium">{weatherData?.weatherData?.wind} m/s</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-[var(--color-secondary)]/50 p-4 md:p-5 rounded-2xl border border-white/10 md:border-l-4 md:border-l-[var(--color-accent)] md:border-t-[1px] relative overflow-hidden">
                                                <div className="absolute top-1/5 right-1/3 p-3 opacity-20 sm:top-0 sm:right-0">
                                                    <AlertCircle className="w-20 h-20 sm:w-8 sm:h-8 text-white" />
                                                </div>
                                                <h3 className="font-bold text-white text-sm mb-2 uppercase tracking-wider text-[var(--color-accent)]">Farmer's Advisory</h3>
                                                <p className="text-xs md:text-sm text-gray-300 leading-relaxed font-light">{weatherData?.weatherData?.advisory?.message}</p>
                                                {
                                                    weatherData?.weatherData?.advisory?.actions?.length > 0 && (
                                                        <>
                                                            <h3 className="font-bold text-white text-sm mb-1 mt-2 uppercase tracking-wider text-[var(--color-accent)]">
                                                                Actions
                                                            </h3>

                                                            <ul className="space-y-1">
                                                                {weatherData.weatherData.advisory.actions.slice(0, 3).map((act, idx) => (
                                                                    <li
                                                                        key={idx}
                                                                        className="text-xs md:text-sm text-gray-300 leading-relaxed font-light ml-4 list-disc"
                                                                    >
                                                                        {act}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </>
                                                    )
                                                }

                                            </div>
                                        </div>
                                    </div>
                                </div>
                        }

                        <div className="bg-[var(--color-primary)] rounded-3xl p-5 md:p-6 border border-white/10 shadow-xl flex flex-col h-full relative overflow-hidden">
                            <div className="flex justify-between items-center mb-6 z-10">
                                <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-[var(--color-accent)]" />
                                    Pending Tasks
                                </h2>
                                <Link href="/calendar" className="text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-black p-2 rounded-full transition-all">
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            {
                                taskLoading ? <TaskListSkeleton />
                                    :
                                    <div className="h-[250px] space-y-3 flex-grow z-10 overflow-y-scroll [scrollbar-width:none] scroll-smooth">
                                        {
                                            taskData?.length > 0 ? (
                                                taskData?.map((item, idx) => (
                                                    <div key={idx} className="group flex items-start gap-4 p-4 bg-[var(--color-secondary)]/30 rounded-xl hover:bg-[var(--color-secondary)] border border-white/5 hover:border-[var(--color-accent)]/30 transition-all">
                                                        <div className={`mt-2 w-1 h-1 rounded-full ring-4 ring-opacity-20 ${item.task_status === 'completed' ? 'bg-green-500 ring-green-500' : 'bg-[var(--color-accent)] ring-[#FFD700]'}`}></div>
                                                        <div className="flex-1">
                                                            <p className={`text-sm font-medium mb-0.5 ${item.task_status === 'completed' ? 'text-gray-500 line-through' : 'text-white group-hover:text-[var(--color-accent)] transition-colors'}`}>
                                                                {item.task_title}
                                                            </p>
                                                            <p className="text-xs text-gray-500 font-mono">{item.task_date}</p>
                                                        </div>
                                                        {item.task_status === 'pending' && <p onClick={() => { taskCompleted(item.task_id) }} className='cursor-pointer text-sm text-[var(--color-accent)] font-mono self-center py-[2px] px-[10px] bg-white/10 rounded-[10px] hover:bg-[var(--color-accent)] hover:text-black transition-all hover:scale-102 active:scale-99'>Done</p>}
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex flex-col items-center justify-center h-full py-10 text-center">
                                                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/10">
                                                        <CheckCircle className="w-8 h-8 text-gray-400" />
                                                    </div>
                                                    <p className="text-gray-400 font-medium">All caught up!</p>
                                                    <p className="text-xs text-gray-500 mt-1">No pending tasks for today.</p>
                                                </div>
                                            )}
                                    </div>
                            }

                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent opacity-20"></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                        <div className="bg-[var(--color-primary)] rounded-3xl p-5 md:p-6 border border-white/10 shadow-xl flex flex-col">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-[var(--color-accent)]" />
                                    Favorite Crops
                                </h2>
                            </div>
                            {
                                favLoading ? <FavouriteCropsSkeleton />
                                    :
                                    <div className="space-y-4 h-[200px] overflow-y-scroll [scrollbar-width:none]">
                                        {
                                            favCropData?.map((crop, idx) => {

                                                const trend = crop.marketPrice >= crop.msp ? 'up' : 'down';
                                                const change = (crop.marketPrice - crop.msp) / crop.msp * 100;

                                                return (
                                                    <div key={idx} className="flex justify-between cursor-pointer items-center p-3 md:p-4 bg-[var(--color-secondary)]/20 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                                                        <div>
                                                            <p className="font-bold text-white text-base md:text-lg">{crop.cropName}</p>
                                                            <p className="text-[10px] md:text-xs text-gray-400">{crop?.mandiName}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-bold text-[var(--color-accent)] text-base md:text-lg">₹{crop?.marketPrice}</p>
                                                            <div className={`inline-flex items-center gap-1 text-[10px] md:text-xs px-2 py-0.5 rounded-full ${trend === 'up' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                                {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                                                {change.toFixed(2)}%
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            }
                                            )
                                        }
                                    </div>
                            }
                            <Link href="/market" className="mt-6 w-full py-3 text-center text-sm font-semibold rounded-xl bg-[var(--color-secondary)]/50 text-gray-400 hover:text-white hover:bg-[var(--color-secondary)] border border-white/5 hover:border-white/10 transition-all">
                                View Full Market
                            </Link>
                        </div>

                        {/* Recent Diagnoses */}
                        <div className="lg:col-span-2 bg-[var(--color-primary)] rounded-3xl p-5 md:p-6 border border-white/10 shadow-xl flex flex-col">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-[var(--color-accent)]" />
                                    Recent Scans
                                </h2>
                                <Link href="/diagnose" className="flex items-center gap-2 text-xs md:text-sm bg-[var(--color-accent)] text-black px-4 py-2 md:px-5 md:py-2 rounded-full font-bold hover:bg-[#e6c200] hover:scale-105 transition-all shadow-lg shadow-[var(--color-accent)]/20">
                                    <Activity className="w-4 h-4" />
                                    New Scan
                                </Link>
                            </div>

                            {
                                cropScanLoading ? <CropScansSkeleton />
                                    :
                                    <div className="flex gap-4 md:gap-5 overflow-x-auto pb-4 pt-2 px-1 [scrollbar-width:none]">
                                        {
                                            cropScanData ?
                                                cropScanData?.map((scan) => (
                                                    <div onClick={() => DisplayScan(scan.scan_id)} key={scan.scan_id} className="min-w-[180px] md:min-w-[220px] bg-[var(--color-secondary)]/30 rounded-2xl p-3 border border-white/5 hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-secondary)] transition-all group cursor-pointer relative top-0 hover:-top-1 duration-300">
                                                        <div className="h-28 md:h-36 w-full rounded-xl overflow-hidden mb-3 relative">
                                                            <img src={scan.scan_image} alt={scan.scan_crop} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                                                            <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-md shadow-sm ${scan.scan_disease === 'Healthy' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                                                                {scan.scan_confidence || 0}%
                                                            </div>
                                                            <div className="absolute bottom-2 left-2">
                                                                <p className="text-white text-[10px] md:text-xs font-medium shadow-black drop-shadow-md">{new Date(scan.scan_createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                                                            </div>
                                                        </div>
                                                        <div className="px-1">
                                                            <div className="flex items-center justify-between">
                                                                <h3 className="font-bold text-white text-sm md:text-base mb-0.5">{scan.scan_crop}</h3>
                                                                <Trash2 onClick={(e) => DeleteScan(scan.scan_id, e)} size={18} className="text-white cursor-pointer hover:text-red-500 transition-all duration-300 active:scale-95" />
                                                            </div>
                                                            <p className="text-xs md:text-sm text-[var(--color-accent)] font-medium">{scan.scan_disease || "Crop Mismatch"}</p>
                                                        </div>
                                                    </div>
                                                ))
                                                :
                                                <div className="py-5 w-full flex flex-col items-center justify-center text-center">
                                                    <div className="w-20 h-20 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl flex items-center justify-center mb-6 group transition-all duration-500 hover:border-[var(--color-accent)]/30">
                                                        <svg className="w-10 h-10 text-[var(--color-accent)] opacity-40 group-hover:opacity-100 transition-opacity duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </div>
                                                    <h3 className="text-white font-bold text-lg mb-2">No Scans Found</h3>
                                                    <p className="text-white/40 text-sm max-w-[280px] leading-relaxed">
                                                        Your scan history is currently empty. Start by analyzing your crops to see the results here.
                                                    </p>
                                                </div>
                                        }

                                    </div>
                            }
                        </div>

                    </div>
                </main>
            </div>
        </>
    );
}
