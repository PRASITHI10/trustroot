import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Satellite, Layers, ZoomIn, ZoomOut, Locate } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GuardianMap() {
  const { state } = useApp();
  const [mapView, setMapView] = useState('satellite'); // 'satellite' | 'terrain' | 'hybrid'

  // Plot coordinates (Pichavaram, Tamil Nadu)
  const plotCenter = { lat: 11.4256, lng: 79.7742 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Forest Plot</h1>
        <p className="text-gray-600">
          View your mangrove area with real-time satellite imagery
        </p>
      </div>

      {/* Map Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {/* Plot Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-600" />
              Plot Information
            </h3>
            <div className="space-y-3">
              <div>
                <div className="text-xs text-gray-500 mb-1">Plot ID</div>
                <div className="font-mono text-sm text-gray-900">
                  PLOT-{state.user.plotId.toString().padStart(3, '0')}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Location</div>
                <div className="text-sm text-gray-900">Pichavaram Mangroves</div>
                <div className="text-xs text-gray-500">Tamil Nadu, India</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Coordinates</div>
                <div className="font-mono text-xs text-gray-900">
                  {plotCenter.lat.toFixed(4)}°N, {plotCenter.lng.toFixed(4)}°E
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Area</div>
                <div className="text-sm text-gray-900">1.2 hectares</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Health Status</div>
                <div className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">
                  <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse" />
                  Healthy (87%)
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map View Toggle */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              Map View
            </h3>
            <div className="space-y-2">
              {[
                { id: 'satellite', label: 'Satellite', icon: '🛰️' },
                { id: 'terrain', label: 'Terrain', icon: '🗺️' },
                { id: 'hybrid', label: 'Hybrid', icon: '🌍' },
              ].map((view) => (
                <button
                  key={view.id}
                  onClick={() => setMapView(view.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    mapView === view.id
                      ? 'bg-emerald-600 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg">{view.icon}</span>
                  {view.label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-50 to-emerald-50 rounded-2xl p-6 border border-blue-100"
          >
            <h3 className="font-semibold text-gray-900 mb-4">Forest Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Trees Planted</span>
                <span className="font-semibold text-gray-900">500</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Survival Rate</span>
                <span className="font-semibold text-emerald-600">85%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Canopy Cover</span>
                <span className="font-semibold text-gray-900">72%</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Map Display */}
        <div className="lg:col-span-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Map Toolbar */}
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Satellite className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-900">
                  {mapView === 'satellite' && 'Satellite View'}
                  {mapView === 'terrain' && 'Terrain View'}
                  {mapView === 'hybrid' && 'Hybrid View'}
                </span>
                <span className="text-sm text-gray-500">• Last updated 2 days ago</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <ZoomIn className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <ZoomOut className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <Locate className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Map Container */}
            <div className="relative h-[600px] bg-gradient-to-br from-blue-100 to-green-100">
              {/* Placeholder Map - Replace with Mapbox */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-16 h-16 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Your Plot: PLOT-{state.user.plotId.toString().padStart(3, '0')}
                  </h3>
                  <p className="text-gray-600 mb-4">Pichavaram Mangrove Forest</p>
                  <p className="text-sm text-gray-500 max-w-md mx-auto">
                    Interactive map will show your exact forest location with satellite imagery overlay.
                    Integration with Mapbox GL requires API key in production.
                  </p>
                  
                  {/* Mock Satellite Image */}
                  <div className="mt-8 p-4 bg-white/50 backdrop-blur-sm rounded-lg inline-block">
                    <div className="text-xs text-gray-600 mb-2">Coordinates</div>
                    <div className="font-mono text-sm font-semibold text-gray-900">
                      {plotCenter.lat.toFixed(6)}°N, {plotCenter.lng.toFixed(6)}°E
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Overlay Info */}
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md rounded-xl p-4 shadow-lg max-w-xs">
                <h4 className="font-semibold text-gray-900 mb-2">NDVI Analysis</h4>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-gray-500">Low</div>
                    <div className="font-semibold text-red-600">&lt; 0.3</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Medium</div>
                    <div className="font-semibold text-yellow-600">0.3-0.6</div>
                  </div>
                  <div>
                    <div className="text-gray-500">High</div>
                    <div className="font-semibold text-green-600">&gt; 0.6</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Your Plot</span>
                    <span className="text-lg font-bold text-emerald-600">0.87</span>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md rounded-xl p-3 shadow-lg">
                <div className="text-xs font-semibold text-gray-900 mb-2">Legend</div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-emerald-500 rounded border border-emerald-600" />
                    <span className="text-gray-700">Your Plot</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded border border-blue-600" />
                    <span className="text-gray-700">Water Bodies</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded border border-yellow-600" />
                    <span className="text-gray-700">Other Vegetation</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map Info */}
          <div className="mt-6 bg-purple-50 border border-purple-100 rounded-2xl p-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Satellite className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Satellite Monitoring Active</h4>
                <p className="text-sm text-gray-600">
                  Your plot is monitored every 5 days using Sentinel-2 satellite imagery. 
                  The next health check is scheduled in 3 days. All data is verified on blockchain.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
