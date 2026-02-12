
import React from 'react';

export function SkeletonCard() {
    return (
        <div className="animate-pulse bg-white rounded-xl p-6 shadow-soft border border-gray-100">
            <div className="flex justify-between mb-4">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-full mt-4"></div>
            <div className="h-3 bg-gray-200 rounded w-3/4 mt-2"></div>
        </div>
    );
}

export function Spinner({ size = 'md', color = 'border-brand-green' }) {
    const sizes = {
        sm: 'w-4 h-4 border-2',
        md: 'w-8 h-8 border-4',
        lg: 'w-12 h-12 border-4',
    };

    return (
        <div className={`${sizes[size]} border-gray-200 border-t-${color.replace('border-', '')} rounded-full animate-spin`}></div>
    );
}

export function LoadingOverlay({ message = "Loading..." }) {
    return (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <Spinner size="lg" />
            <p className="mt-4 text-gray-600 font-medium animate-pulse">{message}</p>
        </div>
    );
}
