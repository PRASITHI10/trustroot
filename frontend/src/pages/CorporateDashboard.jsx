
import React from 'react';
import { Map, BarChart3, FileCheck, Share2, Leaf, ArrowUpRight } from 'lucide-react';
import MapComponent from '../components/MapComponent';

const CorporateDashboard = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar (Desktop) / Header (Mobile) */}
            <div className="bg-white border-b sticky top-0 z-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <Leaf className="h-8 w-8 text-brand-blue" />
                                <span className="ml-2 text-xl font-bold text-gray-900">EcoFund</span>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <span className="bg-brand-blue/10 text-brand-blue px-3 py-1 rounded-full text-sm font-medium">
                                Corporate Sponsor
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Impact Overview</h2>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {[
                        { label: 'Total Funded', value: '₹5,00,000', change: '+12%', color: 'text-gray-900' },
                        { label: 'Carbon Credits', value: '127 Tons', change: '+25 this month', color: 'text-brand-green' },
                        { label: 'Active Plots', value: '15', change: '100% Healthy', color: 'text-brand-blue' },
                        { label: 'Families Supported', value: '20', change: 'Direct Impact', color: 'text-purple-600' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 p-6">
                            <dt className="text-sm font-medium text-gray-500 truncate">{stat.label}</dt>
                            <dd className={`mt-1 text-3xl font-semibold ${stat.color}`}>{stat.value}</dd>
                            <dd className="mt-2 text-sm text-green-600 flex items-center">
                                <ArrowUpRight size={16} className="mr-1" />
                                {stat.change}
                            </dd>
                        </div>
                    ))}
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Live Map & Monitoring */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Map className="text-gray-400" size={20} />
                                Live Monitoring
                            </h3>
                            <button className="text-brand-blue text-sm font-medium hover:underline">View Full Map</button>
                        </div>
                        <div className="h-80 rounded-lg overflow-hidden relative">
                            <MapComponent
                                lat={11.412}
                                lon={79.794}
                                zoom={10}
                                plots={[
                                    { lat: 11.412, lon: 79.794, name: "Plot #001", status: "Healthy", ndvi: 0.87 },
                                    { lat: 11.420, lon: 79.800, name: "Plot #002", status: "Healthy", ndvi: 0.76 },
                                    { lat: 11.405, lon: 79.780, name: "Plot #003", status: "At Risk", ndvi: 0.43 },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Verification & Credits */}
                    <div className="space-y-6">
                        {/* Verification Feed */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <FileCheck className="text-gray-400" size={20} />
                                Recent Verifications
                            </h3>
                            <div className="space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                                            ✓
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Plot #00{i} Verified</p>
                                            <p className="text-xs text-gray-500">NDVI: 0.78 • 2 hours ago</p>
                                            <a href="#" className="text-xs text-brand-blue hover:underline mt-1 block">View on PolygonScan ↗</a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Cert Engine */}
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg p-6 text-white">
                            <h3 className="text-lg font-bold mb-2">Carbon Certificates</h3>
                            <p className="text-gray-300 text-sm mb-4">Download your verified impact report for Q1 2024.</p>
                            <div className="flex gap-3">
                                <button className="flex-1 bg-white text-gray-900 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors">
                                    Download PDF
                                </button>
                                <button className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition-colors">
                                    <Share2 size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main >
        </div >
    );
};

export default CorporateDashboard;
