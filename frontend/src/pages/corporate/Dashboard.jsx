import { useState } from 'react';
import { 
  TrendingUp, 
  Leaf, 
  Users, 
  BarChart3,
  Download,
  Globe,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CorporateDashboard() {
  // Mock data for charts
  const healthTrend = [
    { month: 'Aug', score: 78 },
    { month: 'Sep', score: 81 },
    { month: 'Oct', score: 83 },
    { month: 'Nov', score: 85 },
    { month: 'Dec', score: 84 },
    { month: 'Jan', score: 86 },
    { month: 'Feb', score: 87 },
  ];

  const carbonImpact = [
    { month: 'Aug', tons: 45 },
    { month: 'Sep', tons: 62 },
    { month: 'Oct', tons: 78 },
    { month: 'Nov', tons: 95 },
    { month: 'Dec', tons: 108 },
    { month: 'Jan', tons: 118 },
    { month: 'Feb', tons: 127 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Impact Dashboard</h1>
        <p className="text-gray-600">
          Real-time monitoring of your forest conservation investments
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Investment */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <Globe className="w-8 h-8 opacity-80" />
            <span className="text-sm bg-white/20 px-3 py-1 rounded-full">Total</span>
          </div>
          <div className="text-4xl font-bold mb-1">
            ₹<CountUp end={500000} duration={2} separator="," />
          </div>
          <p className="text-blue-100 text-sm">Total Investment</p>
        </motion.div>

        {/* Forest Health */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8 text-emerald-500" />
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm font-medium">Excellent</span>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-1">
            <CountUp end={87} duration={2} />%
          </div>
          <p className="text-gray-600 text-sm">Avg Health Score</p>
        </motion.div>

        {/* Total Plots */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <Leaf className="w-8 h-8 text-green-500" />
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-1">
            <CountUp end={150} duration={2} />
          </div>
          <p className="text-gray-600 text-sm">Active Forest Plots</p>
        </motion.div>

        {/* Carbon Credits */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-8 h-8 flex items-center justify-center bg-white/20 rounded-lg">
              <span className="text-xl">🌍</span>
            </div>
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Verified</span>
          </div>
          <div className="text-4xl font-bold mb-1">
            <CountUp end={127} duration={2} />
            <span className="text-2xl ml-1">tons</span>
          </div>
          <p className="text-emerald-100 text-sm">CO₂ Offset (Verified)</p>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Forest Health Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Forest Health Trend</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View Details
            </button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={healthTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#888" style={{ fontSize: '12px' }} />
              <YAxis stroke="#888" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }} 
              />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Carbon Impact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Carbon Sequestration</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Download Report
            </button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={carbonImpact}>
              <defs>
                <linearGradient id="carbonGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#888" style={{ fontSize: '12px' }} />
              <YAxis stroke="#888" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="tons" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#carbonGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Impact Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Guardians Supported */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">143</div>
              <div className="text-sm text-gray-600">Forest Guardians</div>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Supporting local families with sustainable income through forest protection
          </p>
        </motion.div>

        {/* Verification Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-100"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">100%</div>
              <div className="text-sm text-gray-600">Blockchain Verified</div>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Every payment and health check recorded immutably on Polygon
          </p>
        </motion.div>

        {/* ESG Compliance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">EU</div>
              <div className="text-sm text-gray-600">Compliant Credits</div>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Article 6 Paris Agreement compliant carbon credits ready for export
          </p>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 rounded-xl font-medium text-gray-700 transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            Download ESG Report
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors shadow-lg">
            <CheckCircle2 className="w-4 h-4" />
            View Certificates
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 rounded-xl font-medium text-gray-700 transition-colors shadow-sm">
            <Globe className="w-4 h-4" />
            Monitor All Plots
          </button>
        </div>
      </div>
    </div>
  );
}
