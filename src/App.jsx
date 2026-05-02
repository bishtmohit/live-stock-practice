import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import SearchPage from './components/SearchPage';
import NearbyPage from './components/NearbyPage';
import PrescriptionsPage from './components/PrescriptionsPage';
import PharmacyDashboard from './components/PharmacyDashboard';
import LiveInventory from './components/LiveInventory';
import Reservations from './components/Reservations';
import PharmacyAnalytics from './components/PharmacyAnalytics';


function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Patient Routes */}
              <Route path="/" element={<SearchPage />} />
              <Route path="/nearby" element={<NearbyPage />} />
              <Route path="/prescriptions" element={<PrescriptionsPage />} />

              {/* Pharmacy Routes */}
              <Route path="/pharmacy" element={<PharmacyDashboard />} />
              <Route path="/pharmacy/inventory" element={<LiveInventory />} />
              <Route path="/pharmacy/reservations" element={<Reservations />} />
              <Route path="/pharmacy/analytics" element={<PharmacyAnalytics />} />


              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
