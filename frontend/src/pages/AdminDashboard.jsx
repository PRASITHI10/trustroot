
import React, { useState } from 'react';
import { Users, AlertTriangle, CheckCircle, Search, Settings } from 'lucide-react';

const AdminDashboard = () => {
    // Mock Data
    const plots = [
        { id: 'P001', guardian: 'Ravi Kumar', status: 'Healthy', ndvi: 0.87, lastTheck: '2024-02-09' },
        { id: 'P002', guardian: 'Lakshmi Devi', status: 'Healthy', ndvi: 0.76, lastTheck: '2024-02-08' },
        { id: 'P003', guardian: 'Muthu Selvam', status: 'At Risk', ndvi: 0.43, lastTheck: '2024-02-05' },
        { id: 'P004', guardian: 'Pending', status: 'Inactive', ndvi: 0.00, lastTheck: '-' },
    ];

    const [filter, setFilter] = useState('All');

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r hidden md:block">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800">NCCR Admin</h1>
                    <p className="text-xs text-gray-500 mt-1">National Carbon Credit Registry</p>
                </div>
                <nav className="mt-6 px-4 space-y-2">
                    <a href="#" className="flex items-center gap-3 px-4 py-3 bg-brand-green/10 text-brand-green rounded-lg font-medium">
                        <Users size={20} /> Convert Plots
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <CheckCircle size={20} /> Verifications
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <AlertTriangle size={20} /> Alerts (1)
                    </a>
                    <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">
                        <Settings size={20} /> Settings
                    </a>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="bg-white border-b px-8 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800">Plot Management</h2>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search plots, guardians..."
                                className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/50"
                            />
                        </div>
                        <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                    </div>
                </header>

                <div className="p-8">
                    {/* Stats Row */}
                    <div className="grid grid-cols-4 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-gray-500 text-sm font-medium">Total Plots</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">150</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-gray-500 text-sm font-medium">Healthy</p>
                            <p className="text-3xl font-bold text-green-600 mt-2">132</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-gray-500 text-sm font-medium">At Risk</p>
                            <p className="text-3xl font-bold text-red-500 mt-2">5</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-gray-500 text-sm font-medium">Credits Issued</p>
                            <p className="text-3xl font-bold text-blue-600 mt-2">12,450</p>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-800">Use Filters</h3>
                            <select
                                onChange={(e) => setFilter(e.target.value)}
                                className="border border-gray-300 rounded-md text-sm px-3 py-1"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Healthy">Healthy</option>
                                <option value="At Risk">At Risk</option>
                            </select>
                        </div>
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4">Plot ID</th>
                                    <th className="px-6 py-4">Guardian</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">NDVI Score</th>
                                    <th className="px-6 py-4">Last Check</th>
                                    <th className="px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {plots.map((plot) => (
                                    <tr key={plot.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-gray-600">{plot.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{plot.guardian}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${plot.status === 'Healthy' ? 'bg-green-100 text-green-700' :
                                                    plot.status === 'At Risk' ? 'bg-red-100 text-red-700' :
                                                        'bg-gray-100 text-gray-600'
                                                }`}>
                                                {plot.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{plot.ndvi.toFixed(2)}</td>
                                        <td className="px-6 py-4 text-gray-500">{plot.lastTheck}</td>
                                        <td className="px-6 py-4">
                                            <button className="text-brand-blue hover:underline font-medium">View Data</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
