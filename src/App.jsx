import { useState, useContext } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import { Activity, ShieldAlert, LayoutDashboard, PlusCircle, List, Upload, User, LogOut, BrainCircuit } from 'lucide-react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import DatasetUpload from './components/DatasetUpload'
import Login from './components/Login'
import Register from './components/Register'
import ProfileUpdate from './components/ProfileUpdate'
import RandomForest from './components/RandomForest'

function Sidebar() {
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="sidebar">
      <div className="logo">
        <ShieldAlert size={28} color="#3b82f6" />
        FraudGuard App
      </div>
      
      <div className="nav-links">
        <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link to="/model" className={`nav-item ${location.pathname === '/model' ? 'active' : ''}`}>
          <BrainCircuit size={20} />
          Random Forest Model
        </Link>
        <Link to="/transactions" className={`nav-item ${location.pathname === '/transactions' ? 'active' : ''}`}>
          <List size={20} />
          Transactions Flow
        </Link>
        <Link to="/analyze" className={`nav-item ${location.pathname === '/analyze' ? 'active' : ''}`}>
          <PlusCircle size={20} />
          Simulate Transaction
        </Link>
        <Link to="/upload" className={`nav-item ${location.pathname === '/upload' ? 'active' : ''}`}>
          <Upload size={20} />
          Batch Upload Dataset
        </Link>
        
        <div style={{ marginTop: '2rem', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Account
        </div>
        <Link to="/profile" className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}>
          <User size={20} />
          Profile ({user?.username})
        </Link>
        <button onClick={logout} className="nav-item" style={{ color: 'var(--color-fraud)', textAlign: 'left', outline: 'none' }}>
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/model" element={<ProtectedRoute><RandomForest /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute><TransactionList /></ProtectedRoute>} />
          <Route path="/analyze" element={<ProtectedRoute><TransactionForm /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute><DatasetUpload /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileUpdate /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
