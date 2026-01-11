import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PatientFormPage from './pages/PatientFormPage';
import PatientsList from './pages/PatientCardsPage'; // Aliased to match Router usage
import AlertsPage from './pages/AlertsPage';
import PatientDetailsPage from './pages/PatientDetailsPage';
import BlockchainExplorer from './pages/BlockchainExplorer';
import KnowledgeBase from './pages/KnowledgeBase';
import Settings from './pages/Settings';
import LoginPage from './pages/LoginPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import Alerts from './pages/Alerts';

import React from 'react';

function ProtectedRoute({ children }: { children: React.ReactElement }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return children;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="intake" element={<PatientFormPage />} />
            <Route path="patients" element={<PatientsList />} />
            <Route path="patients/:id" element={<PatientDetailsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="explorer" element={<BlockchainExplorer />} />
            <Route path="knowledge" element={<KnowledgeBase />} />
            <Route path="settings" element={<Settings />} />
            <Route path="/alerts" element={<Alerts />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;