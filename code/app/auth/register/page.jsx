"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { UserPlus } from 'react-feather';
import { useRouter } from 'next/navigation';

export default function Register() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [gender, setGender] = useState('');


    const registerUser = async (e) => {
        e.preventDefault();

        const registerData = {
            name,
            email,
            password,
            gender
        };

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registerData),
            });
            const data = await response.json();
            if (data.success) {
                console.log(data.message);
                router.push('/auth/login');
            } else {
                console.log(data.message);
            }
        } catch (error) {
            console.log("Error Here : " + error);
        }


    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#1A3A2E] p-6 font-sans">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border-t-8 border-[#FFD700]">
                <div className="p-8">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-[#0B5D3B] rounded-full mb-4 shadow-inner">
                            <span className="text-4xl">🌿</span>
                        </div>
                        <h2 className="text-3xl font-bold text-[#1A3A2E]">Grow With Us</h2>
                        <p className="text-gray-500 mt-2">Start identifying and curing plant diseases today</p>
                    </div>

                    <form className="space-y-4" onSubmit={registerUser}>
                        <div>
                            <label className="block text-sm font-bold text-[#1A3A2E] mb-1 ml-1">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#0B5D3B] focus:ring-0 outline-none transition-all bg-gray-50"
                                placeholder="Enter your name"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-[#1A3A2E] mb-1 ml-1">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#0B5D3B] focus:ring-0 outline-none transition-all bg-gray-50"
                                placeholder="user@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-[#1A3A2E] mb-1 ml-1">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#0B5D3B] focus:ring-0 outline-none transition-all bg-gray-50"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-[#1A3A2E] mb-1 ml-1">Gender</label>
                            <select
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-[#0B5D3B] focus:ring-0 outline-none transition-all bg-gray-50"
                                required
                            >
                                <option value="" disabled hidden>Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="cursor-pointer flex gap-2 items-center justify-center w-full bg-[#0B5D3B] text-white font-semibold py-3 rounded-xl hover:bg-[#054a2e] transition-all duration-200"
                        >
                            <UserPlus size={18} className='mt-[2]' />
                            Sign Up
                        </button>
                    </form>

                    <p className="text-center text-gray-500 mt-4">
                        Already have an account?{' '}
                        <Link href="/auth/login" className="font-semibold text-[#0B5D3B] hover:text-[#1A3A2E] transition">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}