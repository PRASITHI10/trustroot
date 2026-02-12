import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Wallet, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  Clock,
  TrendingUp,
  Calendar,
  Filter
} from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

export default function GuardianPayments() {
  const { state } = useApp();
  const [filterPeriod, setFilterPeriod] = useState('all');

  // Mock payment data (replace with real API data)
  const payments = [
    {
      id: 1,
      amount: 5000,
      date: '2026-02-01T00:00:00',
      status: 'completed',
      txHash: '0x7a3b2c1d9e8f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b',
      plotId: 1,
      healthScore: 87,
      method: 'Smart Contract'
    },
    {
      id: 2,
      amount: 5000,
      date: '2026-01-01T00:00:00',
      status: 'completed',
      txHash: '0x9f4e1d3c5b7a9e8f0d2c4a6b8e1f3d5c7a9b0e2f4d6c8a1b3e5f7d9c0a2b4e6',
      plotId: 1,
      healthScore: 85,
      method: 'Smart Contract'
    },
    {
      id: 3,
      amount: 5000,
      date: '2025-12-01T00:00:00',
      status: 'completed',
      txHash: '0x2c8a5b3d7e9f1a4c6b8d0e2f4a6c8e1b3d5f7a9c0e2b4d6f8a1c3e5d7f9b0a2',
      plotId: 1,
      healthScore: 83,
      method: 'Smart Contract'
    },
  ];

  const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
  const thisMonth = payments.filter(p => 
    new Date(p.date).getMonth() === new Date().getMonth()
  ).reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment History</h1>
        <p className="text-gray-600">
          Track all your earnings with complete blockchain transparency
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Earnings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <Wallet className="w-8 h-8 opacity-80" />
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold mb-1">₹{totalEarnings.toLocaleString()}</div>
          <p className="text-emerald-100 text-sm">Total Earnings</p>
        </motion.div>

        {/* This Month */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between mb-4">
            <Calendar className="w-8 h-8 text-blue-500" />
            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
              Feb 2026
            </span>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">₹{thisMonth.toLocaleString()}</div>
          <p className="text-gray-600 text-sm">This Month</p>
        </motion.div>

        {/* Next Payment */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 border border-purple-100"
        >
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-8 h-8 text-purple-600" />
            <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full font-medium">
              Pending
            </span>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">₹5,000</div>
          <p className="text-gray-600 text-sm">Next Payment in 28 days</p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-lg mb-6">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <div className="flex gap-2">
            {['all', 'this-month', 'last-3-months', 'this-year'].map((period) => (
              <button
                key={period}
                onClick={() => setFilterPeriod(period)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterPeriod === period
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {period === 'all' && 'All Time'}
                {period === 'this-month' && 'This Month'}
                {period === 'last-3-months' && 'Last 3 Months'}
                {period === 'this-year' && 'This Year'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Timeline */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Transaction Timeline</h2>
          <button className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="space-y-0">
          {payments.map((payment, index) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Timeline Line */}
              {index !== payments.length - 1 && (
                <div className="absolute left-6 top-16 bottom-0 w-0.5 bg-gray-200" />
              )}

              {/* Payment Card */}
              <div className="flex gap-4 pb-6">
                {/* Timeline Dot */}
                <div className="relative z-10 flex-shrink-0">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>

                {/* Payment Details */}
                <div className="flex-1 bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        ₹{payment.amount.toLocaleString()} Received
                      </h3>
                      <p className="text-sm text-gray-500">
                        {format(new Date(payment.date), 'MMMM d, yyyy • h:mm a')}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {payment.status}
                    </span>
                  </div>

                  {/* Payment Info Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Health Score</div>
                      <div className="font-medium text-gray-900">{payment.healthScore}%</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Plot ID</div>
                      <div className="font-medium text-gray-900">PLOT-{payment.plotId.toString().padStart(3, '0')}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Method</div>
                      <div className="font-medium text-gray-900">{payment.method}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Blockchain</div>
                      <a
                        href={`https://amoy.polygonscan.com/tx/${payment.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm"
                      >
                        <span className="font-mono">{payment.txHash.slice(0, 10)}...</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Payment Info Card */}
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-2xl p-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Wallet className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">How Payments Work</h4>
            <p className="text-sm text-gray-600 mb-3">
              Every month, our satellite checks your forest health. If NDVI score is above 75%, 
              the smart contract automatically releases ₹5,000 to your wallet. No delays, no middlemen.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs bg-white px-3 py-1 rounded-full text-gray-600 border border-gray-200">
                🛰️ Satellite Verification
              </span>
              <span className="text-xs bg-white px-3 py-1 rounded-full text-gray-600 border border-gray-200">
                ⛓️ Smart Contract
              </span>
              <span className="text-xs bg-white px-3 py-1 rounded-full text-gray-600 border border-gray-200">
                💸 Instant Transfer
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
