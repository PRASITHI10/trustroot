import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Leaf,
  TrendingUp,
  Wallet,
  MapPin,
  Activity,
  Camera,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';

export default function GuardianDashboard() {
  const { state, actions } = useApp();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const healthStatus = state.stats.currentHealth;
  const getHealthColor = () => {
    if (healthStatus >= 75) return 'text-emerald-600 bg-emerald-50';
    if (healthStatus >= 50) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getHealthIcon = () => {
    if (healthStatus >= 75) return <CheckCircle2 className="w-5 h-5" />;
    return <AlertCircle className="w-5 h-5" />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {greeting}, {state.user.name}! 🌿
        </h1>
        <p className="text-gray-600">
          Your mangrove forest is thriving. Keep up the amazing work!
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Earnings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <Wallet className="w-8 h-8 opacity-80" />
            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
              This Month
            </span>
          </div>
          <div className="text-4xl font-bold mb-1">
            ₹<CountUp end={state.stats.totalEarnings} duration={2} separator="," />
          </div>
          <p className="text-emerald-100 text-sm">Total Earnings</p>
        </motion.div>

        {/* Forest Health */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8 text-blue-500" />
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${getHealthColor()}`}>
              {getHealthIcon()}
              <span className="text-sm font-medium">
                {healthStatus >= 75 ? 'Healthy' : healthStatus >= 50 ? 'Moderate' : 'At Risk'}
              </span>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-1">
            <CountUp end={healthStatus} duration={2} />%
          </div>
          <p className="text-gray-600 text-sm">Forest Health Score</p>

          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${healthStatus}%` }}
              transition={{ delay: 0.5, duration: 1 }}
              className={`h-full ${healthStatus >= 75
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                  : healthStatus >= 50
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600'
                    : 'bg-gradient-to-r from-red-500 to-red-600'
                }`}
            />
          </div>
        </motion.div>

        {/* Trees Planted */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <Leaf className="w-8 h-8 text-green-500" />
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-1">
            <CountUp end={state.stats.treesPlanted} duration={2} separator="," />
          </div>
          <p className="text-gray-600 text-sm">Mangroves Protected</p>
        </motion.div>

        {/* CO2 Impact */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-8 h-8 flex items-center justify-center bg-white/20 rounded-lg">
              <span className="text-xl">🌍</span>
            </div>
            <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
              10 Years
            </span>
          </div>
          <div className="text-4xl font-bold mb-1">
            <CountUp end={state.stats.co2Sequestered} duration={2} />
            <span className="text-2xl ml-1">tons</span>
          </div>
          <p className="text-blue-100 text-sm">CO₂ Sequestered</p>
        </motion.div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Upload Evidence Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600" />
              Upload Evidence
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Document your forest's progress. Photos are stored on blockchain for proof.
            </p>
            <button
              onClick={() => window.location.href = '/guardian/upload'}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Upload Photos
            </button>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 mb-2">This Month</div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">8 photos uploaded</span>
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  +2 this week
                </span>
              </div>
            </div>
          </motion.div>

          {/* Next Satellite Check */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Next Check
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Satellite will verify your forest in
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-purple-600">3</span>
              <span className="text-gray-600">days</span>
            </div>
            <div className="mt-4 pt-4 border-t border-purple-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Last check:</span>
                <span className="font-medium text-gray-900">2 days ago</span>
              </div>
            </div>
          </motion.div>

          {/* Location Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              Your Plot
            </h3>
            <div className="space-y-3">
              <div>
                <div className="text-xs text-gray-500 mb-1">Location</div>
                <div className="font-medium text-gray-900">Pichavaram, Tamil Nadu</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Plot ID</div>
                <div className="font-mono text-sm text-gray-900">PLOT-{state.user.plotId.toString().padStart(3, '0')}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Area</div>
                <div className="font-medium text-gray-900">1.2 hectares</div>
              </div>
            </div>
            <button
              onClick={() => window.location.href = '/guardian/map'}
              className="w-full mt-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors text-sm"
            >
              View on Map
            </button>
          </motion.div>
        </div>

        {/* Right Column - Activity & Payments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[
                {
                  type: 'payment',
                  title: 'Payment Received',
                  desc: '₹5,000 deposited to your account',
                  time: '2 hours ago',
                  icon: '💰',
                  color: 'bg-emerald-50 text-emerald-600'
                },
                {
                  type: 'health',
                  title: 'Health Check Completed',
                  desc: 'NDVI Score: 0.87 (Excellent)',
                  time: '2 days ago',
                  icon: '🛰️',
                  color: 'bg-blue-50 text-blue-600'
                },
                {
                  type: 'blockchain',
                  title: 'Blockchain Verified',
                  desc: 'Your evidence was recorded on-chain',
                  time: '2 days ago',
                  icon: '⛓️',
                  color: 'bg-purple-50 text-purple-600'
                },
                {
                  type: 'upload',
                  title: 'Photos Uploaded',
                  desc: '4 new images added to your collection',
                  time: '3 days ago',
                  icon: '📸',
                  color: 'bg-orange-50 text-orange-600'
                },
              ].map((activity, index) => (
                <div key={index} className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
                  <div className={`w-10 h-10 ${activity.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <span className="text-lg">{activity.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{activity.desc}</p>
                    <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Payment History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Payment History</h3>
              <button
                onClick={() => window.location.href = '/guardian/payments'}
                className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">TX Hash</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {[
                    { date: 'Feb 1, 2026', amount: 5000, status: 'Completed', hash: '0x7a3b2c...' },
                    { date: 'Jan 1, 2026', amount: 5000, status: 'Completed', hash: '0x9f4e1d...' },
                    { date: 'Dec 1, 2025', amount: 5000, status: 'Completed', hash: '0x2c8a5b...' },
                  ].map((payment, index) => (
                    <tr key={index} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 text-gray-600">{payment.date}</td>
                      <td className="py-3 font-medium text-gray-900">₹{payment.amount.toLocaleString()}</td>
                      <td className="py-3">
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <a
                          href={`https://amoy.polygonscan.com/tx/${payment.hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 font-mono text-xs"
                        >
                          {payment.hash}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
