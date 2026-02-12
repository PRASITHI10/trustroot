import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../api/client';
import { toast } from 'sonner';

const AppContext = createContext();

// Initial State
const initialState = {
  user: {
    role: 'guardian', // 'guardian' | 'corporate' | 'admin'
    name: 'Ravi Kumar',
    wallet: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    plotId: 1,
  },
  plots: [],
  healthChecks: [],
  payments: [],
  stats: {
    totalEarnings: 0,
    currentHealth: 0,
    treesPlanted: 0,
    co2Sequestered: 0,
  },
  loading: false,
  error: null,
};

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };

    case 'SET_USER':
      return { ...state, user: { ...state.user, ...action.payload } };

    case 'SET_PLOTS':
      return { ...state, plots: action.payload };

    case 'SET_HEALTH_CHECKS':
      return { ...state, healthChecks: action.payload };

    case 'ADD_HEALTH_CHECK':
      return {
        ...state,
        healthChecks: [action.payload, ...state.healthChecks]
      };

    case 'SET_PAYMENTS':
      return { ...state, payments: action.payload };

    case 'ADD_PAYMENT':
      return {
        ...state,
        payments: [action.payload, ...state.payments],
        stats: {
          ...state.stats,
          totalEarnings: state.stats.totalEarnings + action.payload.amount
        }
      };

    case 'UPDATE_STATS':
      return { ...state, stats: { ...state.stats, ...action.payload } };

    default:
      return state;
  }
}

// Provider Component
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize data on mount
  useEffect(() => {
    initializeApp();
  }, []);

  async function initializeApp() {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      // Load initial data (in parallel)
      const [plots, healthChecks, payments] = await Promise.all([
        api.get('/api/plots').catch(() => []),
        api.get('/api/health-checks').catch(() => []),
        api.get('/api/payments').catch(() => []),
      ]);

      dispatch({ type: 'SET_PLOTS', payload: plots || [] });
      dispatch({ type: 'SET_HEALTH_CHECKS', payload: healthChecks || [] });
      dispatch({ type: 'SET_PAYMENTS', payload: payments || [] });

      // Calculate stats
      const stats = calculateStats(healthChecks || [], payments || []);
      dispatch({ type: 'UPDATE_STATS', payload: stats });

    } catch (error) {
      console.error('Init error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      // Removed toast here to prevent annoyance if backend is offline
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }

  function calculateStats(healthChecks, payments) {
    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
    const latestHealth = healthChecks[0]?.ndvi * 100 || 0;
    const treesPlanted = 500; // From plot data
    const co2Sequestered = Math.round(treesPlanted * 0.25); // 250kg per tree over 10 years

    return {
      totalEarnings,
      currentHealth: Math.round(latestHealth),
      treesPlanted,
      co2Sequestered,
    };
  }

  // Actions
  const actions = {
    async triggerHealthCheck(plotId) {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        toast.loading('Checking satellite data...', { id: 'health-check' });

        const result = await api.post('/api/satellite/check', { plot_id: plotId });

        dispatch({ type: 'ADD_HEALTH_CHECK', payload: result.health_data });
        dispatch({
          type: 'UPDATE_STATS', payload: {
            currentHealth: Math.round(result.health_data.ndvi * 100)
          }
        });

        toast.success('Health check completed!', { id: 'health-check' });
        return result;
      } catch (error) {
        toast.error('Health check failed', { id: 'health-check' });
        throw error;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    async recordOnBlockchain(plotId, ndvi) {
      try {
        toast.loading('Recording on blockchain...', { id: 'blockchain' });

        const result = await api.post('/api/blockchain/record', {
          plot_id: plotId,
          ndvi
        });

        toast.success(`Recorded! TX: ${result.tx_hash.slice(0, 10)}...`, {
          id: 'blockchain'
        });
        return result;
      } catch (error) {
        toast.error('Blockchain recording failed', { id: 'blockchain' });
        throw error;
      }
    },

    async uploadEvidence(file, notes) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('notes', notes);
        formData.append('plot_id', state.user.plotId);

        toast.loading('Uploading evidence...', { id: 'upload' });

        const result = await api.post('/api/evidence/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        toast.success('Evidence uploaded successfully!', { id: 'upload' });
        return result;
      } catch (error) {
        toast.error('Upload failed', { id: 'upload' });
        throw error;
      }
    },

    switchRole(role) {
      dispatch({ type: 'SET_USER', payload: { role } });
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </AppContext.Provider>
  );
}

// Custom Hook
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

export default AppContext;
