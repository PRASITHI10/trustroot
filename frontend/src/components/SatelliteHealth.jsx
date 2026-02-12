import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Satellite, RefreshCw, TrendingUp, TrendingDown, Minus, MapPin, Cloud } from 'lucide-react';
import { satelliteApi } from '../api/client';

export function SatelliteHealthCard({ latitude, longitude, plotName, plotId, onHealthUpdate }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkHealth();
  }, [latitude, longitude]);

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await satelliteApi.checkHealth(latitude, longitude);
      setHealth(data);
      onHealthUpdate?.(data);
    } catch (err) {
      setError('Failed to fetch satellite data');
      console.error('Health check error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'HEALTHY':
        return {
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          icon: '🌿',
          label: 'Healthy'
        };
      case 'DEGRADED':
        return {
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          icon: '⚠️',
          label: 'Degraded'
        };
      case 'CRITICAL':
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-400',
          icon: '🔴',
          label: 'Critical'
        };
      default:
        return {
          bg: 'bg-gray-500/10',
          border: 'border-gray-500/30',
          text: 'text-gray-400',
          icon: '❓',
          label: 'Unknown'
        };
    }
  };

  const getNDVIColor = (ndvi) => {
    if (ndvi >= 0.6) return 'from-emerald-500 to-emerald-400';
    if (ndvi >= 0.3) return 'from-amber-500 to-amber-400';
    return 'from-red-500 to-red-400';
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-white/10 rounded w-3/4"></div>
          <div className="h-8 bg-white/10 rounded w-1/2"></div>
          <div className="h-3 bg-white/10 rounded w-full"></div>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-red-500/10 backdrop-blur-sm rounded-2xl border border-red-500/30 p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {plotName || `Plot ${plotId || 'Unknown'}`}
            </h3>
            <p className="text-red-400 text-sm mt-1">{error}</p>
          </div>
          <button
            onClick={checkHealth}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-white text-sm transition-all"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }

  const statusConfig = getStatusConfig(health?.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`${statusConfig.bg} backdrop-blur-sm rounded-2xl border ${statusConfig.border} p-6 transition-all duration-300`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Satellite className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Satellite Health</span>
          </div>
          <h3 className="text-lg font-semibold text-white">
            {plotName || `Plot ${plotId || ''}`}
          </h3>
          <div className="flex items-center gap-1 text-sm text-gray-400 mt-1">
            <MapPin className="w-3 h-3" />
            {latitude?.toFixed(4)}, {longitude?.toFixed(4)}
          </div>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
          {statusConfig.icon} {statusConfig.label}
        </span>
      </div>

      {/* NDVI Score */}
      <div className="mb-6">
        <div className="flex items-end justify-between mb-2">
          <span className="text-sm text-gray-400">Vegetation Index (NDVI)</span>
          <span className="text-3xl font-bold text-white">
            {health?.ndvi?.toFixed(3) || 'N/A'}
          </span>
        </div>
        <div className="h-3 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(health?.ndvi || 0) * 100}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full bg-gradient-to-r ${getNDVIColor(health?.ndvi || 0)} rounded-full`}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Barren</span>
          <span>Sparse</span>
          <span>Moderate</span>
          <span>Dense</span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="bg-white/5 rounded-xl p-3">
          <span className="text-gray-500 text-xs">Satellite</span>
          <p className="font-medium text-white mt-1">{health?.satellite || 'N/A'}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3">
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <Cloud className="w-3 h-3" />
            Cloud Cover
          </div>
          <p className="font-medium text-white mt-1">{health?.cloudCover || 0}%</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3">
          <span className="text-gray-500 text-xs">Capture Date</span>
          <p className="font-medium text-white mt-1">
            {health?.date ? new Date(health.date).toLocaleDateString() : 'N/A'}
          </p>
        </div>
        <div className="bg-white/5 rounded-xl p-3">
          <span className="text-gray-500 text-xs">Image ID</span>
          <p className="font-medium text-white mt-1 truncate text-xs" title={health?.imageId}>
            {health?.imageId?.slice(0, 12) || 'N/A'}...
          </p>
        </div>
      </div>

      {/* Refresh Button */}
      <button
        onClick={checkHealth}
        className="mt-4 w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 group"
      >
        <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
        Refresh Satellite Data
      </button>
    </motion.div>
  );
}

export function SatelliteStatusBadge() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const data = await satelliteApi.getStatus();
      setStatus(data);
    } catch (err) {
      console.error('Failed to load satellite status:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
        <span className="text-xs text-gray-400">Loading...</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
      status?.operational 
        ? 'bg-emerald-500/10 border border-emerald-500/30' 
        : 'bg-amber-500/10 border border-amber-500/30'
    }`}>
      <div className={`w-2 h-2 rounded-full ${
        status?.operational ? 'bg-emerald-400' : 'bg-amber-400'
      } animate-pulse`}></div>
      <Satellite className={`w-3 h-3 ${
        status?.operational ? 'text-emerald-400' : 'text-amber-400'
      }`} />
      <span className={`text-xs font-medium ${
        status?.operational ? 'text-emerald-400' : 'text-amber-400'
      }`}>
        {status?.operational ? 'GEE Connected' : 'Mock Mode'}
      </span>
    </div>
  );
}

export function HealthTrendMini({ latitude, longitude }) {
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrend();
  }, [latitude, longitude]);

  const loadTrend = async () => {
    try {
      const data = await satelliteApi.getTrend(latitude, longitude, 6);
      setTrend(data);
    } catch (err) {
      console.error('Failed to load trend:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !trend || trend.length < 2) {
    return null;
  }

  const latest = trend[trend.length - 1]?.ndvi || 0;
  const oldest = trend[0]?.ndvi || 0;
  const change = latest - oldest;
  const percentChange = oldest > 0 ? ((change / oldest) * 100).toFixed(1) : 0;

  return (
    <div className="flex items-center gap-2">
      {change > 0.05 ? (
        <TrendingUp className="w-4 h-4 text-emerald-400" />
      ) : change < -0.05 ? (
        <TrendingDown className="w-4 h-4 text-red-400" />
      ) : (
        <Minus className="w-4 h-4 text-gray-400" />
      )}
      <span className={`text-sm font-medium ${
        change > 0.05 ? 'text-emerald-400' : change < -0.05 ? 'text-red-400' : 'text-gray-400'
      }`}>
        {change > 0 ? '+' : ''}{percentChange}%
      </span>
    </div>
  );
}

export default SatelliteHealthCard;
