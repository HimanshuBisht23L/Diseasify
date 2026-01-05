'use client'

import WeatherIcon from "@/utils/WeatherIcons";

const WeatherCard = ({ day, icon, high, low, condition }) => {

    return (
        <div className="bg-[var(--color-primary)] rounded-xl p-6 flex max-w-[180px] w-full flex-col justify-center items-center h-[fit-content] shadow-lg border border-white/5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent)]/30 cursor-pointer text-center">
            <div className="font-semibold text-[var(--color-accent)] mb-2">{day || "--"}</div>
            <WeatherIcon icon={icon} size={65} />
            <div className="flex justify-center gap-2 my-1 items-center">
                <span className="font-bold text-md text-white">{high || "--"}°C</span>
                <span className="font-semibold text-gray-400 text-sm">{low || "--"}°C</span>
            </div>
            <div className="text-sm text-gray-400 font-medium">{condition || "--"}</div>
        </div>
    );
};

export default WeatherCard;
