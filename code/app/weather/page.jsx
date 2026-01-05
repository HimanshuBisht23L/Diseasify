'use client'

import React, { useEffect, useState, useMemo } from 'react';
import { Sun, CloudRain, Wind, Droplet, MapPin, CheckCircle, AlertTriangle, Calendar, Activity } from 'react-feather';
import WeatherCard from '@/components/WeatherCard';
import Navbar from '@/components/Navbar';
import WeatherIcon from '@/utils/WeatherIcons';
import { OneLineLoadingSkeleton } from '@/utils/LoadingSkeletons';
import { fetchLocation } from '@/services/MarketServices';

const WeatherApp = () => {
    const [weatherData, setWeatherData] = useState(null);
    const [city, setCity] = useState('');
    const [isLoading, setIsLoading] = useState(false);


    const [currentDateTime, setCurrentDateTime] = useState({ date: '', time: '' });

    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();
            setCurrentDateTime({
                date: now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
                time: now.toLocaleTimeString()
            });
        };
        updateDateTime();
        const timer = setInterval(updateDateTime, 1000);
        return () => clearInterval(timer);
    }, []);


    const getWeatherData = async () => {
        let lat, lng;

        try {
            setIsLoading(true);
            // initial location
            if (!city) {
                console.log("Getting current location");
                const location = await fetchLocation();
                lat = location.latitude;
                lng = location.longitude;
            }

            // search city
            if (city) {
                const response = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY}`);

                if (!response.ok) throw new Error("Geocoding failed");
                const data = await response.json();
                if (!data.length) throw new Error("City not found");

                lat = data[0].lat;
                lng = data[0].lon;
            }

            const response = await fetch(`/api/weather`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lat, lng }),
            });

            if (!response.ok) {
                const text = await response.text();
                console.error('Weather API error:', text);
                return;
            }

            const data = await response.json();
            setCity(data.city.name);
            setWeatherData(data);
            setIsLoading(false);

        } catch (error) {
            console.error("Weather fetch failed:", error.message);
        }
    };

    useEffect(() => {
        getWeatherData();
    }, []);

    // current weather
    const currentWeather = useMemo(() => {
        if (!weatherData?.list) return null;

        const now = Date.now() / 1000;

        return (
            weatherData.list.find(item => item.dt >= now) ||
            weatherData.list[0]
        );
    }, [weatherData]);

    // 7 Days Weather
    const dailyWeather = useMemo(() => {
        if (!weatherData?.list) return [];

        const grouped = weatherData.list.reduce((acc, item) => {
            const date = item.dt_txt.split(" ")[0];
            if (!acc[date]) acc[date] = [];
            acc[date].push(item);
            return acc;
        }, {});

        return Object.values(grouped)
            .slice(0, 7)
            .map(entries => {
                let maxTemp = -Infinity;
                let minTemp = Infinity;
                const conditionCount = {};

                entries.forEach(item => {
                    maxTemp = Math.max(maxTemp, item.main.temp_max);
                    minTemp = Math.min(minTemp, item.main.temp_min);

                    const cond = item.weather[0].main;
                    conditionCount[cond] = (conditionCount[cond] || 0) + 1;
                });

                const dominantCondition = Object.keys(conditionCount)
                    .reduce((a, b) =>
                        conditionCount[a] > conditionCount[b] ? a : b
                    );

                const icon =
                    entries.find(e => e.weather[0].main === dominantCondition)
                        ?.weather[0].icon || entries[0].weather[0].icon;

                return {
                    day: new Date(entries[0].dt * 1000).toLocaleDateString("en-US", {
                        weekday: "short"
                    }),
                    high: Math.round(maxTemp),
                    low: Math.round(minTemp),

                    condition: dominantCondition,
                    icon: icon
                };
            });
    }, [weatherData]);


    const hourlyWeather = useMemo(() => {
        if (!weatherData?.list) return [];

        const now = Date.now() / 1000;

        return weatherData.list
            .filter(item => item.dt >= now)
            .slice(0, 8) // next 24 hours (3h × 8)
            .map(item => ({
                time: new Date(item.dt * 1000).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit"
                }),
                temp: item.main.temp,
                condition: item.weather[0].main,
                icon: item?.weather[0]?.icon
            }));
    }, [weatherData]);


    // Farmer Advisory
    function getFarmerAdvisory(weather) {
        if (!weather) return null;

        const temp = weather.main?.temp;
        const humidity = weather.main?.humidity;
        const windSpeed = weather.wind?.speed;
        const rain = weather.rain?.["3h"] || 0;
        const weatherMain = weather.weather?.[0]?.main;

        const advice = {
            title: "",
            description: "",
            activities: [],
            recommendation: "",
            icon: "sun", // sun | rain | alert
            color: "green", // green | yellow | orange | red | blue
        };

        // SEVERE RISK – Heavy Rain / Storm
        if (
            weatherMain === "Thunderstorm" ||
            rain >= 10 // heavy rain in 3h
        ) {
            advice.title = "High Risk Weather – Farming Not Recommended";
            advice.description =
                "Severe weather conditions can damage crops and soil.";
            advice.activities = [
                "Do NOT apply fertilizer or pesticides",
                "Avoid harvesting and planting",
                "Ensure drainage to prevent flooding",
            ];
            advice.recommendation =
                "Postpone all farming activities and protect crops.";
            advice.icon = "alert";
            advice.color = "red";
            return advice;
        }

        // CAUTION – Light/Moderate Rain
        if (weatherMain === "Rain" || rain > 0) {
            advice.title = "Rain Expected – Use Caution";
            advice.description =
                "Rainfall may disrupt some farming activities.";
            advice.activities = [
                "Avoid spraying fertilizers or pesticides",
                "Delay harvesting if possible",
                "Check field drainage",
            ];
            advice.recommendation =
                "Limit field work and monitor rainfall.";
            advice.icon = "rain";
            advice.color = "yellow";
            return advice;
        }

        // caution – Strong Wind
        if (windSpeed >= 8) {
            advice.title = "Strong Wind Advisory";
            advice.description =
                "High winds may affect spraying and standing crops.";
            advice.activities = [
                "Avoid pesticide spraying",
                "Support tall or weak crops",
            ];
            advice.recommendation =
                "Delay spraying and secure crops.";
            advice.icon = "alert";
            advice.color = "orange";
            return advice;
        }

        if (temp < 15) {
            advice.title = "Cold Weather Advisory";
            advice.description =
                "Low temperatures may slow crop growth.";
            advice.activities = [
                "Avoid planting sensitive crops",
                "Use mulch or crop covers",
            ];
            advice.recommendation =
                "Protect crops from cold stress.";
            advice.icon = "alert";
            advice.color = "blue";
            return advice;
        }

        // IDEAL CONDITIONS
        if (temp >= 20 && temp <= 30 && humidity < 75) {
            advice.title = "Ideal Farming Conditions";
            advice.description =
                "Weather conditions are suitable for most farming activities.";
            advice.activities = [
                "Plant new crops",
                "Harvest mature produce",
                "Apply fertilizer",
                "Irrigate fields if required",
            ];
            advice.recommendation =
                "Proceed with regular farming activities.";
            advice.icon = "sun";
            advice.color = "green";
            return advice;
        }

        // MODERATE
        advice.title = "Moderate Weather Conditions";
        advice.description =
            "Weather is generally stable but not optimal.";
        advice.activities = [
            "Plan farming activities carefully",
            "Monitor weather updates",
        ];
        advice.recommendation =
            "Proceed cautiously and stay updated.";
        advice.icon = "sun";
        advice.color = "blue";

        return advice;
    }


    const advisory = useMemo(() => {
        return getFarmerAdvisory(currentWeather);
    }, [currentWeather]);


    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-[var(--color-secondary)] text-white font-poppins p-4 pb-20 pt-12">
                <div className="max-w-7xl mx-auto">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-accent)] mb-2">Weather Forecast</h1>
                            <p className="text-gray-400 text-sm md:text-base">Real-time weather updates, 7-day forecast, and farmer advisory.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-400 flex items-center gap-2">
                                <Calendar className="w-4 h-4" /> {currentDateTime.date}
                            </span>
                        </div>
                    </div>

                    <section className="mb-12">
                        <div className="bg-[var(--color-primary)] rounded-2xl p-6 md:p-8 shadow-xl border border-white/10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent)]/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 relative z-10">
                                <div>
                                    <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                                        <MapPin className="w-5 h-5 md:w-6 md:h-6 text-[var(--color-accent)]" />
                                        {weatherData?.city?.name || "City Name"}, {weatherData?.city?.country || "Country"}
                                    </h2>
                                    <p className="text-xs md:text-sm text-gray-400 mt-1 ml-1">{currentDateTime.time} • {currentWeather?.weather[0].main || "Condition"}</p>
                                </div>
                                <div className="flex items-center gap-2 mt-4 md:mt-0 w-full md:w-auto">
                                    <div className="relative w-full md:w-auto">
                                        <MapPin className="w-4 h-4 absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
                                        <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter City" className="bg-[var(--color-secondary)] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] outline-none transition-all placeholder-gray-500 w-full text-white" />
                                    </div>
                                    <button onClick={() => getWeatherData()} className="bg-[var(--color-accent)] text-black font-semibold px-6 py-2 rounded-lg hover:bg-[var(--color-accent)]/80 transition-all text-sm cursor-pointer whitespace-nowrap">Search</button>
                                </div>
                            </div>

                            {
                                currentWeather && (
                                    <div className="flex flex-col lg:flex-row justify-between items-center relative z-10 gap-8">
                                        <div className="flex items-center w-full justify-center lg:justify-start">
                                            {currentWeather ? <WeatherIcon icon={currentWeather.weather[0].icon} size={80} /> : <WeatherIcon icon={"01d"} size={80} />}
                                            <div className="ml-6">
                                                <h2 className="text-5xl md:text-6xl font-bold text-white">
                                                    {Math.round(currentWeather?.main?.temp || 0)}°C
                                                </h2>
                                                <p className="text-lg md:text-xl text-[var(--color-accent)] font-medium mt-1">
                                                    {currentWeather?.weather[0].main || "Condition"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-4 md:gap-12 w-full lg:w-auto">
                                            <div className="text-center">
                                                <div className="bg-[var(--color-secondary)]/50 p-3 rounded-full mb-2 mx-auto w-fit border border-white/5">
                                                    <Wind className="w-5 h-5 text-[var(--color-accent)]" />
                                                </div>
                                                <p className="font-bold text-base md:text-lg">{currentWeather?.wind?.speed || "--"} <span className="text-xs font-normal text-gray-400">mph</span></p>
                                                <p className="text-[10px] md:text-xs text-gray-300 uppercase tracking-wider">Wind</p>
                                            </div>
                                            <div className="text-center">
                                                <div className="bg-[var(--color-secondary)]/50 p-3 rounded-full mb-2 mx-auto w-fit border border-white/5">
                                                    <Droplet className="w-5 h-5 text-blue-400" />
                                                </div>
                                                <p className="font-bold text-base md:text-lg">{currentWeather?.main?.humidity || "--"}%</p>
                                                <p className="text-[10px] md:text-xs text-gray-300 uppercase tracking-wider">Humidity</p>
                                            </div>
                                            <div className="text-center">
                                                <div className="bg-[var(--color-secondary)]/50 p-3 rounded-full mb-2 mx-auto w-fit border border-white/5">
                                                    <CloudRain className="w-5 h-5 text-purple-400" />
                                                </div>
                                                <p className="font-bold text-base md:text-lg">{(currentWeather.pop * 100).toFixed(0) || "0"}%</p>
                                                <p className="text-[10px] md:text-xs text-gray-300 uppercase tracking-wider">Precip</p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            }
                        </div>
                    </section>

                    <section className="mb-12">
                        <h2 className="text-xl font-bold mb-6 text-[var(--color-accent)] flex items-center gap-2">
                            <Calendar className="w-5 h-5" /> 7-Day Forecast
                        </h2>
                        {
                            isLoading ?
                                <OneLineLoadingSkeleton />
                                :
                                <div className="flex flex-wrap justify-baseline items-center gap-5 md:gap-10">
                                    {dailyWeather.map((day, index) => (
                                        <WeatherCard
                                            key={index}
                                            day={day.day}
                                            icon={day.icon}
                                            high={day.high}
                                            low={day.low}
                                            condition={day.condition}
                                        />
                                    ))}
                                </div>
                        }
                    </section>

                    <section>
                        <h2 className="text-xl font-bold mb-6 text-[var(--color-accent)] flex items-center gap-2">
                            <Activity className="w-5 h-5" /> Hourly Forecast
                        </h2>
                        {
                            isLoading ?
                                <OneLineLoadingSkeleton />
                                :
                                <div className="bg-[var(--color-primary)] rounded-2xl p-6 shadow-lg overflow-x-auto border border-white/10">
                                    {
                                        hourlyWeather.length !== 0 ?
                                            <div className="flex space-x-4 min-w-max justify-between overflow-x-auto scrollbar-hide">
                                                {
                                                    hourlyWeather.map((hour, index) => (
                                                        <div key={index} className="flex flex-col items-center justify-center gap-1 text-center bg-[#f8f8f8] p-5 rounded-[10px] min-w-[120px] bg-[var(--color-secondary)]/30 border border-white/5 hover:bg-[var(--color-secondary)] hover:border-[var(--color-accent)]/30 hover:translate-y-[-2px] transition-all duration-200 cursor-pointer">
                                                            <p className="font-medium text-gray-400">{hour.time || "-- : --"}</p>
                                                            <WeatherIcon icon={hour.icon} size={30} />
                                                            <p className="font-bold text-white">{hour.temp || "--"}°C</p>
                                                            <p className='text-[12px] font-medium text-gray-500'>{hour.condition || "--"}</p>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                            :
                                            <div className="flex flex-col items-center justify-center py-12 w-full">
                                                <div className="bg-[var(--color-secondary)]/50 p-4 rounded-full mb-4 border border-white/5">
                                                    <Activity className="w-8 h-8 text-gray-500/30" />
                                                </div>
                                                <p className="text-gray-400 font-medium">No hourly data available</p>
                                                <p className="text-xs text-gray-500 mt-1">Try searching for a different location to see the forecast.</p>
                                            </div>
                                    }
                                </div>
                        }
                    </section>

                    <section className="mt-12">
                        <h2 className="text-xl font-bold mb-6 text-[var(--color-accent)] flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" /> Farmer's Advisory
                        </h2>
                        {
                            isLoading ?
                                <OneLineLoadingSkeleton />
                                :
                                <>
                                    {
                                        advisory && <div className={`bg-[var(--color-primary)] rounded-2xl p-6 shadow-lg border-l-4 border-${advisory.color}-500`}>
                                            <div className="flex flex-col md:flex-row items-start">
                                                <div className={`p-3 rounded-full mb-4 md:mb-0 md:mr-4 bg-${advisory.color}-500/10`}>
                                                    {advisory?.icon === "sun" ? (
                                                        <Sun className={`w-8 h-8 text-${advisory.color}-400`} />
                                                    ) : (
                                                        <AlertTriangle className={`w-8 h-8 text-${advisory.color}-400`} />
                                                    )}
                                                </div>

                                                <div className="flex-1 w-full">
                                                    <h3 className={`text-xl font-bold mb-2 text-${advisory.color}-400`}>
                                                        {advisory.title || "--"}
                                                    </h3>

                                                    <p className="text-gray-300 mb-4 text-sm md:text-base">
                                                        {advisory.description || "--"}
                                                    </p>

                                                    <ul className="list-disc pl-5 mb-4 text-gray-400 space-y-1 text-sm md:text-base">
                                                        {advisory.activities.map((item, i) => (
                                                            <li key={i}>{item}</li>
                                                        ))}
                                                    </ul>

                                                    <div className={`bg-[var(--color-secondary)]/50 border border-${advisory.color}-500/20 rounded-lg p-4`}>
                                                        <div className="flex items-center">
                                                            <CheckCircle className={`w-5 h-5 text-${advisory.color}-400 mr-2 flex-shrink-0`} />
                                                            <p className={`font-medium text-${advisory.color}-300 text-sm md:text-base`}>
                                                                Recommended Activity: {advisory.recommendation || "--"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    }
                                </>
                        }
                    </section>
                </div>
            </div>

            <footer className="py-5 text-center bg-[var(--color-secondary)] text-gray-400 border-t border-white/10">
                <p>&copy; {new Date().getFullYear()} Desisify. All rights reserved.</p>
            </footer>
        </>
    );
};

export default WeatherApp;

