import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'

// Pages
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import DatasetUpload from './pages/DatasetUpload'
import NodesManagement from './pages/NodesManagement'
import Preprocessing from './pages/Preprocessing'
import TrustOptimization from './pages/TrustOptimization'
import PrivacyAgreement from './pages/PrivacyAgreement'
import AccessControl from './pages/AccessControl'
import BlockchainAudit from './pages/BlockchainAudit'
import ResultsComparison from './pages/ResultsComparison'

import UserPortal from './pages/UserPortal'

import { useAuth } from './context/AuthContext'

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="h-screen flex items-center justify-center font-bold">Verifying Session...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Root Redirector
const RootRedirect = () => {
  const { isAdmin } = useAuth();
  return <Navigate to={isAdmin ? "/dashboard" : "/user-portal"} replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<RootRedirect />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="user-portal" element={<UserPortal />} />
          <Route path="upload" element={<DatasetUpload />} />
          <Route path="nodes" element={<NodesManagement />} />
          <Route path="preprocessing" element={<Preprocessing />} />
          <Route path="trust-optimization" element={<TrustOptimization />} />
          <Route path="privacy" element={<PrivacyAgreement />} />
          <Route path="access-control" element={<AccessControl />} />
          <Route path="audit" element={<BlockchainAudit />} />
          <Route path="results" element={<ResultsComparison />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
