'use client'

import { userContext } from '@/Provider/UserProvider';
import React, { useContext, useState } from 'react'
import { FileText, Mail, Send, User } from 'react-feather'
import { useRouter } from 'next/navigation';

function Contact() {

    const { user } = useContext(userContext);
    const router = useRouter();
    const [sending1, setSending1] = useState(false);
    const [sending2, setSending2] = useState(false);
    const [formData, setFormData] = useState({
        user_id: "",
        name: "",
        email: "",
        subject: "",
        message: "",
        avatar: ""
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const sendContactMessage = async (e) => {
        e.preventDefault()

        if (!user) {
            router.push("/auth/login")
            return;
        }


        if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            alert("Please fill all the fields")
            return
        }

        setSending1(true);
        setTimeout(() => {
            setSending2(true);
        }, 1000);

        setTimeout(() => {
            setSending1(false);
            setSending2(false);
        }, 2000);


        if (user) {
            formData.avatar = user.avatar_url;
            formData.user_id = user._id;
        }

        try {
            const res = await fetch("/api/user/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            })

            const data = await res.json();

            if (data?.success) {
                console.log("Message sent successfully")
            }
            else {
                console.log("Message not sent")
            }

        } catch (error) {
            console.log("ERROR : ", error)
        } finally {
            setFormData({
                name: "",
                email: "",
                subject: "",
                message: "",
                avatar: "",
                user_id: ""
            })
        }
    }

    const inputContainerStyles = "flex items-center gap-3 border border-gray-200 p-3 rounded-lg focus-within:border-[var(--color-primary)] focus-within:ring-1 focus-within:ring-[var(--color-primary)] transition-all duration-200 bg-gray-50"
    const inputStyles = "w-full bg-transparent outline-none text-gray-700 placeholder:text-gray-400"

    return (
        <section id="contact" className='py-20 bg-gradient-to-b from-white to-[#e1e1e1] flex items-center justify-center px-4'>
            <div className="max-w-4xl w-full flex flex-col items-center">
                <div className="text-center mb-12">
                    <h2 className='text-3xl font-bold text-[var(--color-primary)] relative inline-block'>
                        Contact Us
                    </h2>
                    <p className='text-[#4a5565] max-w-xl mx-auto mt-6'>
                        Have any questions or need assistance? Our team is here to help. Fill out the form below and we'll get back to you as soon as possible.
                    </p>
                </div>

                <form
                    onSubmit={sendContactMessage}
                    className='w-full max-w-2xl bg-white p-8 md:p-12 shadow-xl shadow-gray-200/50 rounded-2xl flex flex-col gap-6'
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={inputContainerStyles}>
                            <User size={20} className='text-gray-400' />
                            <input
                                name="name"
                                className={inputStyles}
                                type="text"
                                placeholder='Full Name'
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className={inputContainerStyles}>
                            <Mail size={20} className='text-gray-400' />
                            <input
                                name="email"
                                className={inputStyles}
                                type="email"
                                placeholder='Email Address'
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className={inputContainerStyles}>
                        <FileText size={20} className='text-gray-400' />
                        <input
                            name="subject"
                            className={inputStyles}
                            type="text"
                            placeholder='Subject'
                            value={formData.subject}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <textarea
                            name="message"
                            className='w-full outline-none border border-gray-200 p-4 rounded-lg min-h-[150px] resize-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200 bg-gray-50 text-gray-700 placeholder:text-gray-400'
                            placeholder='How can we help you?'
                            value={formData.message}
                            onChange={handleChange}
                            required
                        ></textarea>
                    </div>

                    <button
                        type='submit'
                        disabled={sending1}
                        className={`group relative overflow-hidden flex gap-3 items-center justify-center bg-[var(--color-primary)] ${sending1 ? "text-gray-400" : "text-white"} font-semibold cursor-pointer py-3 rounded-lg hover:bg-[#095234] transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg shadow-green-900/20 `}
                    >
                        {sending1 ? "Sending..." : "Send Message"}
                        {
                            sending1 ?
                                <Send size={20} className={`text-[var(--color-accent)] absolute z-10 top-1/2 -translate-y-1/2 left-3 rotate-25 transition-transform ${sending1 && "translate-x-50 ease-in-out duration-1000"} ${sending2 && "translate-x-150 ease-in-out duration-800"}`} />
                                :
                                <Send size={20} className={`text-[var(--color-accent)] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform`} />
                        }
                    </button>
                </form>
            </div>
        </section>
    )
}

export default Contact