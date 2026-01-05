import {
    Sun,
    Moon,
    Cloud,
    CloudDrizzle,
    CloudRain,
    CloudSnow,
    CloudLightning,
    Wind,
} from "react-feather";

const WeatherIcon = ({ icon, size }) => {
    const icons = {
        // ☀️ Clear
        "01d": (
            <Sun
                size={size}
                className="text-orange-500 fill-current stroke-current"
            />
        ),
        "01n": (
            <Moon
                size={size}
                className="text-gray-300 fill-current stroke-current"
            />
        ),

        // ⛅ Few Clouds
        "02d": (
            <Cloud
                size={size}
                className="text-sky-400 fill-current stroke-current"
            />
        ),
        "02n": (
            <Cloud
                size={size}
                className="text-sky-500 fill-current stroke-current"
            />
        ),

        // ☁️ Clouds
        "03d": (
            <Cloud
                size={size}
                className="text-slate-400 fill-current stroke-current"
            />
        ),
        "03n": (
            <Cloud
                size={size}
                className="text-slate-400 fill-current stroke-current"
            />
        ),

        "04d": (
            <Cloud
                size={size}
                className="text-slate-500 fill-current stroke-current"
            />
        ),
        "04n": (
            <Cloud
                size={size}
                className="text-slate-500 fill-current stroke-current"
            />
        ),

        // 🌧️ Drizzle
        "09d": (
            <CloudDrizzle
                size={size}
                className="text-blue-400 fill-current stroke-current"
            />
        ),
        "09n": (
            <CloudDrizzle
                size={size}
                className="text-blue-500 fill-current stroke-current"
            />
        ),

        // 🌧️ Rain
        "10d": (
            <CloudRain
                size={size}
                className="text-blue-500 fill-current stroke-current"
            />
        ),
        "10n": (
            <CloudRain
                size={size}
                className="text-blue-600 fill-current stroke-current"
            />
        ),

        // ⛈️ Thunder
        "11d": (
            <CloudLightning
                size={size}
                className="text-[grey]/99 stroke-current"
            />
        ),
        "11n": (
            <CloudLightning
                size={size}
                className="text-[black]/70 stroke-current"
            />
        ),

        // ❄️ Snow
        "13d": (
            <CloudSnow
                size={size}
                className="text-cyan-400 stroke-current"
            />
        ),
        "13n": (
            <CloudSnow
                size={size}
                className="text-cyan-300 stroke-current"
            />
        ),

        // 🌫️ Mist
        "50d": (
            <Wind
                size={size}
                className="text-gray-400 stroke-current"
            />
        ),
        "50n": (
            <Wind
                size={size}
                className="text-gray-500 stroke-current"
            />
        ),
    };


    return icons[icon] || <Sun size={size} className="text-orange-500" fill="#ff6900" />;
};

export default WeatherIcon;
