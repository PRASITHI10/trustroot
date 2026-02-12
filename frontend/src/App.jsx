import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Toaster } from 'sonner';

// Layouts
import GuardianLayout from './layouts/GuardianLayout';
import CorporateLayout from './layouts/CorporateLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages
import GuardianDashboard from './pages/guardian/Dashboard';
import GuardianUpload from './pages/guardian/Upload';
import GuardianPayments from './pages/guardian/Payments';
import GuardianMap from './pages/guardian/Map';

import CorporateDashboard from './pages/corporate/Dashboard';
import CorporateMonitoring from './pages/corporate/Monitoring';
import CorporateCredits from './pages/corporate/Credits';
import CorporateReports from './pages/corporate/Reports';

import AdminDashboard from './pages/admin/Dashboard';
import AdminPlots from './pages/admin/Plots';
import AdminGuardians from './pages/admin/Guardians';
import AdminAnalytics from './pages/admin/Analytics';
import AdminAudit from './pages/admin/Audit';

// Landing
import LandingPage from './pages/Landing';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-blue-50">
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Guardian Routes */}
            <Route path="/guardian" element={<GuardianLayout />}>
              <Route index element={<Navigate to="/guardian/dashboard" replace />} />
              <Route path="dashboard" element={<GuardianDashboard />} />
              <Route path="upload" element={<GuardianUpload />} />
              <Route path="payments" element={<GuardianPayments />} />
              <Route path="map" element={<GuardianMap />} />
            </Route>

            {/* Corporate Routes */}
            <Route path="/corporate" element={<CorporateLayout />}>
              <Route index element={<Navigate to="/corporate/dashboard" replace />} />
              <Route path="dashboard" element={<CorporateDashboard />} />
              <Route path="monitoring" element={<CorporateMonitoring />} />
              <Route path="credits" element={<CorporateCredits />} />
              <Route path="reports" element={<CorporateReports />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="plots" element={<AdminPlots />} />
              <Route path="guardians" element={<AdminGuardians />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="audit" element={<AdminAudit />} />
            </Route>
          </Routes>

          {/* Global Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'white',
                border: '1px solid #e5e7eb',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              },
              className: 'font-sans',
            }}
          />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
