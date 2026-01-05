'use client'

import Link from 'next/link'
import { Home, AlertTriangle, ArrowLeft } from 'react-feather'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--color-secondary)] flex items-center justify-center p-4 font-poppins text-white relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-accent)]/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--color-primary)]/20 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

      <div className="bg-[var(--color-primary)] p-8 md:p-12 rounded-3xl border border-white/10 shadow-2xl max-w-lg w-full text-center relative z-10">
        
        <div className="bg-[var(--color-secondary)] w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 border border-white/5 shadow-inner">
           <AlertTriangle className="w-10 h-10 text-[var(--color-accent)]" />
        </div>

        <h1 className="text-6xl font-bold text-[var(--color-accent)] mb-2">404</h1>
        <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
        
        <p className="text-gray-400 mb-8 leading-relaxed">
          Oops! The field you are looking for seems to be barren. The page might have been moved, deleted, or never existed in this harvest.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/"
              className="flex items-center justify-center gap-2 bg-[var(--color-accent)] text-black font-semibold py-3 px-6 rounded-xl hover:bg-[#e6c200] transition-transform active:scale-95 shadow-[0_0_20px_rgba(255,215,0,0.2)]"
            >
              <Home className="w-4 h-4" /> Go Home
            </Link>
            
            <button 
              onClick={() => window.history.back()}
              className="flex items-center justify-center gap-2 bg-transparent border border-white/10 text-gray-300 font-semibold py-3 px-6 rounded-xl hover:bg-white/5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Go Back
            </button>
        </div>
      </div>
    </div>
  )
}
