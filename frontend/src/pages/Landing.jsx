import { motion } from 'framer-motion';
import { Leaf, Building2, Shield, ArrowRight, Satellite, Lock, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'guardian',
      title: 'Forest Guardian',
      description: 'Protect mangroves, earn income, build a sustainable future',
      icon: Leaf,
      gradient: 'from-emerald-500 to-green-600',
      path: '/guardian',
      stats: ['₹60K/year', '500+ trees', 'Real-time pay']
    },
    {
      id: 'corporate',
      title: 'Corporate Sponsor',
      description: 'Transparent ESG impact with blockchain-verified carbon credits',
      icon: Building2,
      gradient: 'from-blue-500 to-indigo-600',
      path: '/corporate',
      stats: ['70% cheaper', '100% verified', 'EU compliant']
    },
    {
      id: 'admin',
      title: 'NCCR Admin',
      description: 'Monitor, verify, and regulate carbon credit programs nationwide',
      icon: Shield,
      gradient: 'from-purple-500 to-pink-600',
      path: '/admin',
      stats: ['Real-time audit', 'Zero leakage', 'Full transparency']
    },
  ];

  const features = [
    {
      icon: Satellite,
      title: 'Satellite Intelligence',
      description: 'Sentinel-2 monitors forest health every 5 days with 10m precision'
    },
    {
      icon: Lock,
      title: 'Blockchain Proof',
      description: 'Immutable records on Polygon ensure zero manipulation'
    },
    {
      icon: Zap,
      title: 'Instant Payments',
      description: 'Smart contracts auto-release funds when trees are verified healthy'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-blue-900 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-60 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-20 right-60 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      <div className="relative">
        {/* Header */}
        <header className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-2xl">🌿</span>
              </div>
              <div>
                <div className="text-2xl font-bold">TrustRoot</div>
                <div className="text-sm text-emerald-300">Blue Carbon MRV Platform</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full"
            >
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Live on Polygon Mumbai</span>
            </motion.div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-6 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="inline-block mb-4 px-4 py-2 bg-emerald-500/20 backdrop-blur-sm rounded-full text-emerald-300 text-sm font-medium">
              ⛓️ Blockchain-Verified Carbon Credits
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Where Money Moves
              <br />
              <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                Only When Trees Breathe
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Stop greenwashing. Start proving. Satellite AI + blockchain + direct payments =
              <span className="text-emerald-400 font-semibold"> verified forest protection.</span>
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-3 gap-8 max-w-3xl mx-auto mb-20"
          >
            <div>
              <div className="text-4xl font-bold text-emerald-400">70%</div>
              <div className="text-gray-400 text-sm">Cost Reduction</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-400">95%</div>
              <div className="text-gray-400 text-sm">Fund Efficiency</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400">100%</div>
              <div className="text-gray-400 text-sm">Transparency</div>
            </div>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20"
          >
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </motion.div>
        </section>

        {/* Role Selection */}
        <section className="container mx-auto px-6 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <h2 className="text-3xl font-bold text-center mb-4">Choose Your Portal</h2>
            <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
              Select your role to access your personalized dashboard
            </p>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {roles.map((role, index) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="group cursor-pointer"
                  onClick={() => navigate(role.path)}
                >
                  <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all h-full flex flex-col">
                    <div className={`w-16 h-16 bg-gradient-to-br ${role.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-2xl group-hover:shadow-3xl transition-shadow`}>
                      <role.icon className="w-8 h-8 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold mb-3">{role.title}</h3>
                    <p className="text-gray-400 mb-6 flex-grow">{role.description}</p>

                    <div className="space-y-2 mb-6">
                      {role.stats.map((stat, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                          {stat}
                        </div>
                      ))}
                    </div>

                    <button className={`w-full bg-gradient-to-r ${role.gradient} text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 group-hover:shadow-xl transition-all`}>
                      Enter Portal
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="container mx-auto px-6 py-12 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-gray-400 text-sm">
              © 2026 TrustRoot. Built for a greener future.
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">Documentation</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
              <a href="https://amoy.polygonscan.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                View on Polygonscan
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
