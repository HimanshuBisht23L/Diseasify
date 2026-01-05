import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        // For API This will work correctly.....
        // const { lat, lng } = await request.json();
        // const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
        // const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`);
        // if (!response.ok) {
        //     throw new Error('Failed to load dummy weather JSON');
        // }
        // const data = await response.json();
        // return NextResponse.json(data);


        // This is for testing purpose....
        const res = await fetch(
            `${'http://localhost:3000'}/data/WeatherDataDummy.json`
        );

        if (!res.ok) {
            throw new Error('Failed to load dummy weather JSON');
        }

        const data = await res.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: 'Failed to fetch weather data' },
            { status: 500 }
        );
    }
}
