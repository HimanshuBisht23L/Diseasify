"use client"

import { userContext } from '@/Provider/UserProvider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useContext, useState } from 'react';
import { LogIn } from 'react-feather';


export default function Login() {

    const router = useRouter();
    const { checkAuth } = useContext(userContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(false);

        if (!email || !password) {
            setError(true);
            setEmail('');
            setPassword('');
            setRememberMe(false);
            return;
        }

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, rememberMe }),
                credentials: "include",
            });

            const data = await response.json();

            if (!data.success) {
                setError(true);
                console.error("Login failed:", data.message);
                return;
            }


            await checkAuth();
            router.push("/");
            console.log("Login success:", data.message);
        } catch (err) {
            setError(true);
            console.error("Login error:", err);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#1a3a2e] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-6 sm:space-y-8 bg-white p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl shadow-[0_-8px_0px_0px_#FFD700]">
                <div className="text-center relative">
                    <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-[#0B5D3B] rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
                        <span className="text-[#FFD700] text-2xl sm:text-3xl">🌿</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1A3A2E] tracking-tight">
                        Diseasify
                    </h2>
                    <p className="mt-2 sm:mt-3 text-sm text-slate-600">
                        Sign in to identify and manage your account
                    </p>
                    {error && <p className="bg-red-100 text-red-500 px-4 py-2 rounded-[5px] mt-3 text-sm font-semibold">Invalid email or password</p>}
                </div>

                <form className="mt-6 sm:mt-8 space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-[#1A3A2E] mb-1.5">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    if (error) setError(false);
                                    setEmail(e.target.value)
                                }}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#0B5D3B] focus:border-transparent transition duration-200 outline-none text-slate-900 placeholder:text-slate-400"
                                placeholder="user@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-[#1A3A2E] mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => {
                                    if (error) setError(false);
                                    setPassword(e.target.value)
                                }}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#0B5D3B] focus:border-transparent transition duration-200 outline-none text-slate-900 placeholder:text-slate-400"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 text-sm">
                        <label className="flex items-center cursor-pointer group">
                            <input
                                onClick={() => setRememberMe(!rememberMe)}
                                type="checkbox"
                                className="w-4 h-4 text-[#0B5D3B] border-slate-300 rounded focus:ring-[#0B5D3B] transition cursor-pointer"
                            />
                            <span className="ml-2 text-slate-600 group-hover:text-[#1A3A2E] transition">Remember me</span>
                        </label>
                        <a href="#" className="font-semibold text-[#0B5D3B] hover:text-[#1A3A2E] transition">
                            Forgot password?
                        </a>
                    </div>

                    <button
                        type="submit"
                        className="flex items-center justify-center gap-2 w-full py-3 sm:py-3.5 px-4 cursor-pointer bg-[#0B5D3B] hover:bg-[#054a2e] text-white font-semibold rounded-xl shadow-lg shadow-[#0B5D3B]/20 outline-none ring-2 border-none transition duration-200 transform active:scale-[0.98] border-b-4 "
                    >
                        <LogIn size={18} className='mt-[2]' />
                        Sign In
                    </button>
                </form>

                <div className="mt-6 sm:mt-8 pt-6 border-t border-slate-100 text-center">
                    <p className="text-sm text-slate-600">
                        New to the garden?{' '}
                        <Link href="/auth/register" className="font-bold text-[#0B5D3B] hover:text-[#1A3A2E] transition">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}