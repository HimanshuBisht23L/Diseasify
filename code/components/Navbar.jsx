'use client'

import { userContext } from '@/Provider/UserProvider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useContext, useEffect, useRef, useState } from 'react';
import Avatar from 'react-avatar';
import { ChevronDown, Grid, LogOut, Menu, User, X } from 'react-feather';

function Navbar() {

    const { user, isAuthenticate, checkAuth } = useContext(userContext);
    const router = useRouter();
    const dropdownRef = useRef(null);
    const [activeLink, setActiveLink] = useState("Home")
    const [dropdown, setDropdown] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const path = location.pathname;
        path === "/" ? setActiveLink("home") : setActiveLink(path.replace("/", ""))
    }, [])

    const setActiveTab = (tab) => {
        setActiveLink(tab);
        setMobileMenuOpen(false);
    }

    const scrollToContact = (e) => {
        e.preventDefault();
        setMobileMenuOpen(false);

        const path = location.pathname;
        if (path !== '/') {
            router.push("/?scrollTo=contact");
            router.refresh()
        }
        const contact = document.getElementById("contact");
        contact?.scrollIntoView({ behavior: "smooth" });
    }

    const scrollToFeatures = (e) => {
        e.preventDefault();

        const path = location.pathname;
        if (path !== '/') {
            router.push("/?scrollTo=features");
            router.refresh()
        }
        const features = document.getElementById("features");
        features?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    const logoutUser = async () => {
        const res = await fetch("/api/auth/logout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include"
        })

        const data = await res.json();
        console.log(res);
        if (data.success) {
            await checkAuth();
            router.push("/auth/login");
            setMobileMenuOpen(false);
            router.refresh();
        }
        else {
            console.log(data.message);
        }
    }

    const navLinks = [
        { name: 'Home', link: '/', id: 'home' },
        { name: 'About', link: '/about', id: 'about' }
    ];

    return (
        <div className='sticky top-0 z-50 border-b border-[#ffffff36] flex justify-between items-center px-4 md:px-8 py-3 bg-[#184633]'>
            <div className='flex items-center justify-center gap-2'>
                <img src="/favicon/favicon-32x32.png" alt="favicon" />
                <h1 className='text-2xl font-bold text-white'>Agro AI</h1>
            </div>

            {/* Desktop Navigation */}
            <div className='hidden md:flex items-center text-white justify-center gap-5'>
                {navLinks.map((item) => (
                    <Link
                        key={item.id}
                        onClick={(e) => setActiveTab(item.id)}
                        className={`${activeLink === item.id && 'bg-[#ffffff12] text-[var(--color-accent)]'} px-2 py-1 rounded-lg transition duration-200 hover:bg-[#ffffff12]`}
                        href={item.link}
                    >
                        {item.name}
                    </Link>
                ))}
                <Link onClick={(e) => scrollToFeatures(e)} className={`px-2 py-1 rounded-lg transition duration-200 hover:bg-[#ffffff12]`} href="/">Features</Link>
                <Link onClick={(e) => scrollToContact(e)} className={`px-2 py-1 rounded-lg transition duration-200 hover:bg-[#ffffff12]`} href="/">Contact</Link>
            </div>

            {/* Desktop User Logic */}
            <div className="hidden md:block">
                {isAuthenticate ?
                    (
                        <>
                            <div ref={dropdownRef} className='relative z-10'>
                                <div className='flex items-center gap-2 cursor-pointer' onClick={() => setDropdown(!dropdown)}>
                                    {
                                        user?.avatar_url ? <img src={user?.avatar_url} alt="avatar" className="w-8 h-8 rounded-full" /> : <Avatar name={user?.name} size="30" round />
                                    }
                                    <span className='text-white font-semibold'>{user?.name?.split(" ")[0]}</span>
                                    <ChevronDown className={`text-white transition duration-300 ${dropdown ? "rotate-180" : ""}`} />
                                </div>
                                {
                                    dropdown &&
                                    <div className={`absolute top-10 right-0 w-[10rem] border border-[#1aa54633] bg-[#ffffff] rounded-[4px] overflow-hidden animate-[var(--animation-dropdown)] shadow-lg`}>
                                        <button onClick={() => { router.push("/profile"); setDropdown(false) }} className='w-full flex items-center justify-start gap-2 cursor-pointer text-left px-[1rem] py-[0.4rem] transition duration-200 hover:bg-[#ffd700] hover:text-black'>
                                            <User color='#194231' strokeWidth={2} size={18} />
                                            Profile
                                        </button>
                                        <button onClick={() => { router.push("/dashboard"); setDropdown(false) }} className='w-full flex items-center justify-start gap-2 cursor-pointer text-left px-[1rem] py-[0.4rem] transition duration-200 hover:bg-[#ffd700] hover:text-black'>
                                            <Grid color='#194231' strokeWidth={2} size={18} />
                                            Dashboard
                                        </button>
                                        <button onClick={() => { logoutUser(); setDropdown(false) }} className='w-full flex items-center justify-start gap-2 cursor-pointer text-left px-[1rem] py-[0.4rem] transition duration-200 hover:bg-[#ffd700] hover:text-black'>
                                            <LogOut color='#194231' strokeWidth={2} size={18} />
                                            Logout
                                        </button>
                                    </div>
                                }
                            </div>
                        </>
                    )
                    :
                    <button onClick={() => router.push("/auth/login")} className='bg-[#ffffff12] cursor-pointer text-white px-[1.5rem] py-[0.4rem] rounded-lg transition duration-200 hover:bg-[#9b9b9b14] hover:text-[var(--color-accent)]'>Login</button>
                }
            </div>

            <button
                className="md:hidden text-white p-2 cursor-pointer"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Menu"
            >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {mobileMenuOpen && (
                <div className="absolute top-[60px] left-0 w-full bg-[#184633] border-b border-[#ffffff36] shadow-xl md:hidden flex flex-col items-center py-4 gap-4 animate-[var(--animation-mobile-menu)]">
                    {navLinks.map((item) => (
                        <Link
                            key={item.id}
                            onClick={(e) => setActiveTab(item.id)}
                            className={`${activeLink === item.id ? 'bg-[#ffffff12] text-[var(--color-accent)]' : 'text-white'} w-3/4 text-center px-4 py-2 rounded-lg transition duration-200 hover:bg-[#ffffff12]`}
                            href={item.link}
                        >
                            {item.name}
                        </Link>
                    ))}
                    <Link onClick={(e) => { scrollToFeatures(e); setMobileMenuOpen(false) }} className={`text-white w-3/4 text-center px-4 py-2 rounded-lg transition duration-200 hover:bg-[#ffffff12]`} href="/">Features</Link>
                    <Link onClick={(e) => { scrollToContact(e); setMobileMenuOpen(false) }} className={`text-white w-3/4 text-center px-4 py-2 rounded-lg transition duration-200 hover:bg-[#ffffff12]`} href="/">Contact</Link>

                    <div className="w-3/4 h-[1px] bg-[#ffffff36] my-2"></div>

                    {isAuthenticate ? (
                        <div className="flex flex-col items-center gap-3 w-full">
                            <div className="flex items-center gap-2 mb-2">
                                {user?.avatar_url ? <img src={user?.avatar_url} alt="avatar" className="w-8 h-8 rounded-full" /> : <Avatar name={user?.name} size="30" round />}
                                <span className='text-white font-semibold'>{user?.name}</span>
                            </div>
                            <button onClick={() => { router.push("/profile"); setMobileMenuOpen(false) }} className='text-white flex items-center justify-center gap-2 w-3/4 px-4 py-2 rounded-lg hover:bg-[#ffffff12] cursor-pointer'>
                                <User color='white' strokeWidth={2} size={18} />
                                Profile</button>
                            <button onClick={() => { router.push("/dashboard"); setMobileMenuOpen(false) }} className='text-white flex items-center justify-center gap-2 w-3/4 px-4 py-2 rounded-lg hover:bg-[#ffffff12] cursor-pointer'>
                                <Grid color='white' strokeWidth={2} size={18} />
                                Dashboard
                            </button>
                            <button onClick={() => { logoutUser(); }} className='text-red-400 flex items-center justify-center gap-2 w-3/4 px-4 py-2 rounded-lg hover:bg-[#ffffff12] cursor-pointer'>
                                <LogOut color='red' strokeWidth={2} size={18} />
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => { router.push("/auth/login"); setMobileMenuOpen(false); }} className='bg-[#ffffff12] text-white px-8 py-2 rounded-lg transition duration-200 hover:bg-[#9b9b9b14] hover:text-[var(--color-accent)] cursor-pointer'>Login</button>
                    )}
                </div>
            )}
        </div>
    );
}

export default Navbar