import React from 'react'

export function OneLineLoadingSkeleton() {
    return (
        <>
            <div className='flex flex-col gap-2'>
                {
                    [1, 2, 3, 4].map((_, i) => {
                        return (
                            <div key={i} className="relative w-full h-5 bg-gradient-to-r from-[#d1d5dc2b] to-[#d1d5dc24] via-[#d1d5dc] rounded-md overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-[var(--animation-slideRight)]" />
                            </div>
                        )
                    })
                }
            </div>
        </>
    )
}


export function MandiSkeleton({ count = 4 }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="relative rounded-2xl p-5 bg-[var(--color-primary)]/60 border border-white/10 overflow-hidden"
                >
                    <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/10 to-white/5" />
                    <div className="h-5 w-3/4 bg-white/10 rounded-md mb-3" />
                    <div className="h-4 w-1/2 bg-white/10 rounded-md mb-2" />
                    <div className="h-3 w-24 bg-white/10 rounded-md mb-6" />
                    <div className="h-px w-full bg-white/10 mb-4" />
                    <div className="flex justify-between items-end">
                        <div>
                            <div className="h-3 w-20 bg-white/10 rounded-md mb-2" />
                            <div className="h-6 w-32 bg-white/10 rounded-md" />
                        </div>

                        <div className="text-right">
                            <div className="h-3 w-20 bg-white/10 rounded-md mb-2 ml-auto" />
                            <div className="h-4 w-16 bg-white/10 rounded-md ml-auto" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export function CropAdviceSkeleton() {
    return (
        <div className="relative rounded-2xl p-3 bg-[var(--color-primary)]/60 border border-white/10 overflow-hidden">
            <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/10 to-white/5" />
            <div className="h-6 w-28 bg-white/10 rounded-md mb-3" />
            <div className="space-y-2 mb-3">
                <div className="h-5 w-full bg-white/10 rounded-md" />
                <div className="h-5 w-11/12 bg-white/10 rounded-md" />
            </div>
            <div className="h-8 w-32 bg-white/10 rounded-full" />
        </div>
    );
};


export function CropGridSkeleton({ count = 8 }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-4 h-full overflow-hidden">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="relative rounded-xl p-4 bg-[var(--color-primary)]/50 border border-white/10 flex flex-col items-center justify-center overflow-hidden"
                >
                    <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
                    <div className="h-12 w-12 bg-white/10 rounded-full mb-3" />
                    <div className="h-4 w-20 bg-white/10 rounded-md" />
                </div>
            ))}
        </div>
    );
};


export function ProfileSkeleton() {
    return (
        <div className="w-full animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-[var(--color-primary)]/60 h-fit border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center">
                    <div className="relative mb-4">
                        <div className="w-32 h-32 rounded-full bg-white/10"></div>
                        <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/20"></div>
                    </div>
                    <div className="h-5 w-40 bg-white/20 rounded mb-2"></div>
                    <div className="h-4 w-28 bg-white/10 rounded mb-4"></div>
                    <div className="h-3 w-36 bg-white/10 rounded"></div>
                </div>
                <div className="lg:col-span-2 bg-[var(--color-primary)]/60 border border-white/10 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="h-6 w-56 bg-white/20 rounded"></div>
                        <div className="h-4 w-24 bg-white/10 rounded"></div>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <div className="h-3 w-24 bg-white/10 rounded mb-2"></div>
                            <div className="h-12 w-full bg-white/10 rounded-xl"></div>
                        </div>
                        <div>
                            <div className="h-3 w-28 bg-white/10 rounded mb-2"></div>
                            <div className="h-12 w-full bg-white/10 rounded-xl"></div>
                        </div>
                        <div>
                            <div className="h-3 w-24 bg-white/10 rounded mb-2"></div>
                            <div className="flex items-center gap-4">
                                <div className="h-12 flex-1 bg-white/10 rounded-xl"></div>
                                <div className="h-4 w-20 bg-white/10 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export function TaskListSkeleton({ count = 4 }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="relative rounded-xl p-4 bg-[var(--color-primary)]/50 border border-white/10 flex items-center gap-3 overflow-hidden"
                >
                    <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
                    <div className="h-4 w-4 bg-white/10 rounded-full" />
                    <div className="h-4 w-3/4 bg-white/10 rounded-md" />
                </div>
            ))}
        </div>
    );
}


export function WeatherSkeleton() {
    return (
        <div className="relative lg:col-span-2 rounded-xl p-5 bg-[var(--color-primary)]/50 border border-white/10 overflow-hidden flex flex-col gap-4">
            <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
            <div className="h-4 w-32 bg-white/10 rounded-md" />
            <div className="flex items-center gap-4">
                <div className="h-14 w-14 bg-white/10 rounded-full" />
                <div className="space-y-2 w-full">
                    <div className="h-6 w-1/2 bg-white/10 rounded-md" />
                    <div className="h-4 w-1/2 bg-white/10 rounded-md" />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
                {Array.from({ length: 12 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="h-10 bg-white/10 rounded-lg"
                    />
                ))}
            </div>
        </div>
    );
}


export function FavouriteCropsSkeleton({ count = 2 }) {
    return (
        <div className="grid grid-rows-2 gap-4">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="relative rounded-xl p-2 bg-[var(--color-primary)]/50 border border-white/10 flex flex-col items-start justify-center overflow-hidden"
                >
                    <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
                    <div className="h-12 w-12 bg-white/10 rounded-full mb-3" />
                    <div className="h-4 w-full bg-white/10 rounded-md" />
                </div>
            ))}
        </div>
    );
}


export function CropScansSkeleton({ count = 4 }) {
    return (
        <div className="flex justify-center items-center gap-4 h-full">
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="relative w-full h-[80%] rounded-xl p-4 bg-[var(--color-primary)]/50 border border-white/10 flex flex-col items-center justify-center overflow-hidden"
                >
                    <div className="absolute inset-0 skeleton-shimmer bg-gradient-to-r from-white/5 via-white/15 to-white/5" />
                    <div className="h-full w-full bg-white/10 rounded-[10px] mb-3 p-2" />
                    <div className="h-5 w-full bg-white/10 rounded-[10px] mb-2" />
                    <div className="h-4 w-14 self-start bg-white/10 rounded-[10px]" />
                </div>
            ))}
        </div>
    );
}
