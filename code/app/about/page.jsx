import Navbar from '@/components/Navbar'
import React from 'react'
import features from '../../public/Data/AboutPageData.json'

function AboutPage() {

    return (
        <>
            <Navbar />
            <div className="bg-[var(--color-secondary)] font-poppins text-white">

                <main className="max-w-6xl mx-auto px-6 py-16">
                    <section className="text-center mb-20">
                        <h1 className="text-5xl font-bold text-[var(--color-accent)] mb-6"><span className='text-white'>About</span> Desisify</h1>
                        <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
                            Desisify is a comprehensive digital ecosystem designed to modernize agriculture.
                            We bridge the gap between traditional farming and advanced technology,
                            providing farmers with the tools they need to thrive in a changing climate.
                        </p>
                    </section>

                    <section className="grid md:grid-cols-2 gap-8">
                        {
                            features?.map((feature, index) => (
                                <div
                                    key={index}
                                    className="bg-[var(--color-primary)] p-8 rounded-2xl shadow-xl border border-white/10 hover:shadow-2xl transition-all duration-300"
                                >
                                    <div className="text-4xl mb-4 text-[var(--color-accent)]">{feature.icon}</div>
                                    <h2 className="text-2xl font-semibold text-white mb-3">{feature.title}</h2>
                                    <p className="text-gray-400 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            ))
                        }
                    </section>

                    <section className="mt-24 bg-[var(--color-primary)] text-white rounded-3xl p-12 text-center border border-white/10 shadow-xl">
                        <h2 className="text-3xl font-bold mb-6 text-[var(--color-accent)]">Our Mission</h2>
                        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                            To empower every farmer with data-driven insights, ensuring food security
                            and sustainable livelihoods through accessible, cutting-edge technology.
                        </p>
                    </section>
                </main>

                <footer className="py-5 text-center bg-[var(--color-secondary)] text-gray-400 border-t border-white/10">
                    <p>&copy; {new Date().getFullYear()} Desisify. All rights reserved.</p>
                </footer>
            </div>
        </>
    )
}

export default AboutPage