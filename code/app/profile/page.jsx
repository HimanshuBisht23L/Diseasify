'use client'

import React, { useContext, useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { User, Mail, Lock, Camera, Save, Edit2, UserPlus } from 'react-feather';
import { userContext } from '@/Provider/UserProvider';
import Avatar from 'react-avatar';
import { ProfileSkeleton } from '@/utils/LoadingSkeletons';


export default function ProfilePage() {
    const { user, checkAuth } = useContext(userContext)
    const [userData, setUserData] = useState(emptyUser);
    const [isEditing, setIsEditing] = useState(false);
    const [Loading, setIsLoading] = useState(true);
    const [file, setFile] = useState(null);

    useEffect(() => {
        if (user) {
            const DataNeeded = {
                name: user.name,
                email: user.email,
                gender: user.gender,
                avatar_url: user.avatar_url,
                createdAt: user.createdAt,
                avatar_public_id: user.avatar_public_id
            }
            setUserData(DataNeeded)
            setIsLoading(false)
        }
    }, [user])

    const handleImageChange = (e) => {
        if (!isEditing) {
            setIsEditing(true);
        }
        const file = e.target.files[0];
        if (!file) return;
        setFile(file);
        const previewUrl = URL.createObjectURL(file);
        setUserData({ ...userData, avatar_url: previewUrl });
    }


    const handleSave = async () => {
        setIsEditing(false);

        try {
            // sending image first
            let url;
            let public_id;
            if (file) {
                const formdata = new FormData();
                formdata.append("image", file);
                formdata.append("old_public_id", userData.avatar_public_id);

                const response = await fetch("/api/user/avatar", {
                    method: "POST",
                    body: formdata
                })

                const data = await response.json();

                if (data?.success) {
                    url = data?.avatarURL;
                    public_id = data?.public_id;
                }
                else {
                    console.log("Image not uploaded");
                }
            }

            // sending user data
            let data;
            if (url) {
                data = {
                    name: userData.name,
                    email: userData.email,
                    gender: userData.gender,
                    avatar_url: url,
                    avatar_public_id: public_id
                }
            }
            else {
                data = {
                    name: userData.name,
                    email: userData.email,
                    gender: userData.gender,
                    avatar_url: userData.avatar_url,
                    avatar_public_id: userData.avatar_public_id
                }
            }

            const response = await fetch("/api/user/update", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })

            const res = await response.json();
            if (res?.success) {
                console.log("User updated successfully");
                await checkAuth();
            }
            else {
                console.log("User not updated");
            }

        } catch (error) {
            console.log("ERROR HERE : " + error);
        }

    };


    const handleCancel = () => {
        if (userData?.avatar !== user.avatar) {
            if (file) {
                setFile(null);
            }
            URL.revokeObjectURL(userData.avatar);
        }
        setUserData({ ...user });
        setIsEditing(false);
    };

    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <div className="bg-[var(--color-secondary)] font-poppins text-white pb-20 flex-grow">
                <main className="max-w-4xl mx-auto px-4 pt-6 md:pt-12">
                    <div className="mb-6 md:mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-accent)] mb-2">My Profile</h1>
                        <p className="text-gray-400 text-sm md:text-base">Manage your account settings and preferences.</p>
                    </div>

                    {

                        !Loading ?
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                                <div className="md:col-span-1">
                                    <div className="bg-[var(--color-primary)] rounded-3xl p-5 md:p-6 border border-white/10 shadow-xl text-center relative overflow-hidden group">
                                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-[var(--color-accent)]/10 rounded-full blur-3xl pointer-events-none"></div>

                                        <div className="relative mx-auto w-28 h-28 md:w-32 md:h-32 mb-4">
                                            {
                                                userData?.avatar_url === "" ?
                                                    <Avatar name={userData?.name} size={125} round className='cursor-pointer shadow-[0_0_10px_0_white]/10' />
                                                    :
                                                    <img
                                                        src={userData.avatar_url}
                                                        alt="Profile"
                                                        className="w-full h-full rounded-full object-cover border-4 border-[var(--color-secondary)] shadow-lg"
                                                    />
                                            }
                                            <label className="absolute bottom-0 right-0 p-2 bg-[var(--color-accent)] text-black rounded-full cursor-pointer hover:bg-[#e6c200] transition-colors shadow-lg">
                                                <Camera className="w-4 h-4" />
                                                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                            </label>
                                        </div>

                                        <h2 className="text-lg md:text-xl font-bold text-white mb-1">{userData.name}</h2>
                                        <p className="text-[var(--color-accent)] text-sm font-medium mb-4">Premium Farmer</p>
                                        <p className="text-gray-400 text-xs">Member since {new Date(userData.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <div className="bg-[var(--color-primary)] rounded-3xl p-5 md:p-8 border border-white/10 shadow-xl">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="text-xs sm:text-sm md:text-xl font-bold flex items-center gap-2">
                                                <User className="sm:w-5 sm:h-5 h-4 w-4 text-[var(--color-accent)] " />
                                                Personal Information
                                            </h3>
                                            {!isEditing ? (
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="flex items-center cursor-pointer gap-2 text-sm text-[var(--color-accent)] hover:text-white transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" /> Edit Profile
                                                </button>
                                            ) : (
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={handleCancel}
                                                        className="text-sm cursor-pointer text-gray-400 hover:text-white transition-colors"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        onClick={handleSave}
                                                        className="flex items-center cursor-pointer gap-2 text-sm bg-[var(--color-accent)] text-black px-4 py-1.5 rounded-full font-semibold hover:bg-[#e6c200] transition-colors"
                                                    >
                                                        <Save className="w-4 h-4" /> Save
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-sm text-gray-400 ml-1">Full Name</label>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                                    <input
                                                        type="text"
                                                        value={userData.name}
                                                        onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                                                        disabled={!isEditing}
                                                        className={`w-full bg-[var(--color-secondary)] border ${isEditing ? 'border-[var(--color-accent)]/50 focus:border-[var(--color-accent)]' : 'border-white/5'} rounded-xl py-3 pl-12 pr-4 text-white outline-none transition-all placeholder-gray-600 disabled:opacity-70`}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm text-gray-400 ml-1">Email Address</label>
                                                <div className="relative">
                                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                                    <input
                                                        type="email"
                                                        value={userData.email}
                                                        onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                                                        disabled={!isEditing}
                                                        className={`w-full bg-[var(--color-secondary)] border ${isEditing ? 'border-[var(--color-accent)]/50 focus:border-[var(--color-accent)]' : 'border-white/5'} rounded-xl py-3 pl-12 pr-4 text-white outline-none transition-all placeholder-gray-600 disabled:opacity-70`}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm text-gray-400 ml-1">Gender</label>
                                                <div className="relative">
                                                    <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                                                    <select
                                                        value={userData.gender}
                                                        onChange={(e) => setUserData({ ...userData, gender: e.target.value })}
                                                        disabled={!isEditing}
                                                        className={`w-full cursor-pointer bg-[var(--color-secondary)] border ${isEditing ? 'border-[var(--color-accent)]/50 focus:border-[var(--color-accent)]' : 'border-white/5'} rounded-xl py-3 pl-12 pr-4 text-white outline-none transition-all appearance-none disabled:opacity-70`}
                                                    >
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Other">Other</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm text-gray-400 ml-1">Password</label>
                                                <div className="relative">
                                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                                    <input
                                                        type="password"
                                                        value="********"
                                                        disabled={true}
                                                        className="w-full bg-[var(--color-secondary)]/50 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-gray-400 outline-none"
                                                    />
                                                    <button className="absolute cursor-pointer right-4 top-1/2 -translate-y-1/2 text-xs text-[var(--color-accent)] hover:underline">
                                                        Change
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            :
                            <ProfileSkeleton />
                    }
                </main>
            </div>
        </div>
    );
}


export const emptyUser = {
    name: "",
    email: "",
    avatar: "",
    gender: "",
    createdAt: ""
};
