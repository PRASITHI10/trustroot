
import React, { useState, useEffect } from 'react';
import { Camera, MapPin, UploadCloud, IndianRupee, TreePine, Satellite, RefreshCw, TrendingUp } from 'lucide-react';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { SatelliteHealthCard, SatelliteStatusBadge } from '../components/SatelliteHealth';
import { satelliteApi } from '../api/client';

// Mock Data
const MOCK_GUARDIAN = {
    name: "Ravi Kumar",
    plotId: 1,
    earnings: 15000,
    healthScore: 87, // Healthy
    nextCheck: "3 days",
    trees: 500,
    plotLocation: { lat: 11.412, lng: 79.794 },
    plotName: "Pichavaram Mangrove"
};

const GuardianDashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [photo, setPhoto] = useState(null);
    const [uploadStatus, setUploadStatus] = useState(null);
    const [satelliteHealth, setSatelliteHealth] = useState(null);

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(URL.createObjectURL(file));
            // In real app: upload to IPFS via backend
        }
    };

    const submitEvidence = async () => {
        setUploadStatus("Uploading to IPFS...");
        setTimeout(() => {
            setUploadStatus("Verifying Location...");
            setTimeout(() => {
                setUploadStatus("Success! Recorded on Blockchain.");
            }, 1500);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-brand-green flex items-center gap-2">
                        <TreePine className="h-6 w-6" />
                        TrustRoot Guardian
                    </h1>
                    <div className="flex items-center gap-3">
                        <SatelliteStatusBadge />
                        <div className="text-sm font-medium text-gray-600">
                            {MOCK_GUARDIAN.name}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-6">

                {/* DASHBOARD TAB */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                <p className="text-gray-500 text-xs uppercase font-semibold">Earnings (This Month)</p>
                                <div className="flex items-baseline mt-1">
                                    <span className="text-2xl font-bold text-gray-900">₹{MOCK_GUARDIAN.earnings}</span>
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                                <p className="text-gray-500 text-xs uppercase font-semibold flex items-center gap-1">
                                    <Satellite className="w-3 h-3" />
                                    Satellite Health
                                </p>
                                <div className="flex items-baseline mt-1">
                                    <span className={`text-2xl font-bold ${
                                        satelliteHealth?.status === 'HEALTHY' ? 'text-green-600' : 
                                        satelliteHealth?.status === 'DEGRADED' ? 'text-orange-500' : 
                                        'text-red-500'
                                    }`}>
                                        {satelliteHealth?.ndvi ? (satelliteHealth.ndvi * 100).toFixed(0) : MOCK_GUARDIAN.healthScore}%
                                    </span>
                                    <span className="ml-1 text-xs text-gray-500">
                                        {satelliteHealth?.status || 'NDVI'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Satellite Health Card */}
                        <div className="bg-gradient-to-br from-emerald-900 to-teal-800 rounded-xl p-1">
                            <SatelliteHealthCard
                                latitude={MOCK_GUARDIAN.plotLocation.lat}
                                longitude={MOCK_GUARDIAN.plotLocation.lng}
                                plotName={MOCK_GUARDIAN.plotName}
                                plotId={MOCK_GUARDIAN.plotId}
                                onHealthUpdate={setSatelliteHealth}
                            />
                        </div>

                        {/* Action Card */}
                        <div className="bg-gradient-to-r from-brand-green to-emerald-600 rounded-xl p-6 text-white shadow-lg">
                            <h3 className="text-lg font-bold mb-2">Next Satellite Check</h3>
                            <p className="opacity-90 mb-4">Scheduled in {MOCK_GUARDIAN.nextCheck}. Keep the forest healthy to ensure your payment of ₹5,000.</p>
                            <button
                                onClick={() => setActiveTab('upload')}
                                className="bg-white text-brand-green px-4 py-2 rounded-lg font-semibold text-sm w-full"
                            >
                                Upload Evidence Now
                            </button>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                            <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
                            <div className="space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center gap-3 pb-3 border-b last:border-0 last:pb-0">
                                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-brand-green">
                                            <IndianRupee size={16} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Payment Received</p>
                                            <p className="text-xs text-gray-500">From Smart Contract • 5 days ago</p>
                                        </div>
                                        <div className="ml-auto text-sm font-semibold text-green-600">+₹5,000</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* UPLOAD TAB */}
                {activeTab === 'upload' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border-dashed border-2 border-gray-300 flex flex-col items-center justify-center min-h-[300px]">
                            {photo ? (
                                <div className="relative w-full">
                                    <img src={photo} alt="Preview" className="w-full h-64 object-cover rounded-lg" />
                                    <button
                                        onClick={() => setPhoto(null)}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                                    >
                                        ×
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <Camera className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <label className="bg-brand-green text-white px-6 py-3 rounded-lg font-semibold cursor-pointer">
                                        Take Photo
                                        <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                                    </label>
                                    <p className="text-gray-500 text-sm mt-2">or select from gallery</p>
                                </>
                            )}
                        </div>

                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex items-start gap-3">
                                <MapPin className="text-brand-blue min-w-[20px] mt-1" />
                                <div>
                                    <p className="font-medium text-gray-900">Location Verified</p>
                                    <p className="text-xs text-gray-500">Lat: 11.412, Lon: 79.794 (Pichavaram)</p>
                                </div>
                            </div>
                        </div>

                        <button
                            disabled={!photo || uploadStatus}
                            onClick={submitEvidence}
                            className={`w-full py-4 rounded-xl font-bold text-white shadow-md transition-all ${!photo ? 'bg-gray-300 cursor-not-allowed' : 'bg-brand-green hover:bg-emerald-700'}`}
                        >
                            {uploadStatus || "Submit Evidence"}
                        </button>
                    </div>
                )}

                {/* SATELLITE TAB */}
                {activeTab === 'satellite' && (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-emerald-900 to-teal-800 rounded-2xl p-1">
                            <SatelliteHealthCard
                                latitude={MOCK_GUARDIAN.plotLocation.lat}
                                longitude={MOCK_GUARDIAN.plotLocation.lng}
                                plotName={MOCK_GUARDIAN.plotName}
                                plotId={MOCK_GUARDIAN.plotId}
                                onHealthUpdate={setSatelliteHealth}
                            />
                        </div>

                        {/* Health History */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-brand-green" />
                                Health History
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { date: 'Feb 10, 2026', ndvi: 0.82, status: 'HEALTHY' },
                                    { date: 'Jan 25, 2026', ndvi: 0.78, status: 'HEALTHY' },
                                    { date: 'Jan 10, 2026', ndvi: 0.75, status: 'HEALTHY' },
                                    { date: 'Dec 25, 2025', ndvi: 0.72, status: 'HEALTHY' },
                                ].map((check, i) => (
                                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                        <div>
                                            <p className="font-medium text-gray-900">{check.date}</p>
                                            <p className="text-xs text-gray-500">Satellite Verification</p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-bold ${check.status === 'HEALTHY' ? 'text-green-600' : 'text-orange-500'}`}>
                                                {(check.ndvi * 100).toFixed(0)}%
                                            </p>
                                            <p className="text-xs text-gray-500">{check.status}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Info Card */}
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                            <h4 className="font-semibold text-blue-900 mb-2">📡 How Satellite Monitoring Works</h4>
                            <p className="text-sm text-blue-700">
                                We use Google Earth Engine to analyze Sentinel-2 satellite imagery. 
                                The NDVI (Normalized Difference Vegetation Index) measures plant health. 
                                Values above 0.6 indicate healthy, dense vegetation.
                            </p>
                        </div>
                    </div>
                )}

                {/* MY PLOT TAB */}
                {activeTab === 'map' && (
                    <div className="h-[calc(100vh-140px)] rounded-xl overflow-hidden relative">
                        <MapComponent
                            lat={11.412}
                            lon={79.794}
                            plots={[{ lat: 11.412, lon: 79.794, name: "Your Plot", status: "Healthy", ndvi: 0.87 }]}
                        />

                        {/* Overlay Info */}
                        <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-lg z-10">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-xs uppercase font-bold text-gray-500">Current Status</p>
                                    <p className="text-lg font-bold text-brand-green">Healthy (NDVI: 0.87)</p>
                                </div>
                                <div className="h-2 w-24 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-green w-[87%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </main>

            {/* Mobile Nav */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-between items-center z-50 md:hidden">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`flex flex-col items-center p-2 ${activeTab === 'dashboard' ? 'text-brand-green' : 'text-gray-400'}`}
                >
                    <TreePine size={24} />
                    <span className="text-[10px] mt-1 font-medium">Home</span>
                </button>
                <button
                    onClick={() => setActiveTab('satellite')}
                    className={`flex flex-col items-center p-2 ${activeTab === 'satellite' ? 'text-brand-green' : 'text-gray-400'}`}
                >
                    <Satellite size={24} />
                    <span className="text-[10px] mt-1 font-medium">Health</span>
                </button>
                <button
                    onClick={() => setActiveTab('upload')}
                    className={`flex flex-col items-center p-2 ${activeTab === 'upload' ? 'text-brand-green' : 'text-gray-400'}`}
                >
                    <Camera size={24} />
                    <span className="text-[10px] mt-1 font-medium">Upload</span>
                </button>
                <button
                    onClick={() => setActiveTab('map')}
                    className={`flex flex-col items-center p-2 ${activeTab === 'map' ? 'text-brand-green' : 'text-gray-400'}`}
                >
                    <MapPin size={24} />
                    <span className="text-[10px] mt-1 font-medium">Map</span>
                </button>
            </nav>
        </div>
    );
};

export default GuardianDashboard;
