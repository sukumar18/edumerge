import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import store from './store';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MasterSetup from './pages/MasterSetup';
import SeatMatrix from './pages/SeatMatrix';
import Applicants from './pages/Applicants';
import Admissions from './pages/Admissions';
import './styles/global.css';

function PrivateRoute({ children, roles }) {
  const { user } = useSelector(s => s.auth);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { user } = useSelector(s => s.auth);
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/master" element={<PrivateRoute roles={['admin']}><MasterSetup /></PrivateRoute>} />
      <Route path="/seat-matrix" element={<PrivateRoute roles={['admin']}><SeatMatrix /></PrivateRoute>} />
      <Route path="/applicants" element={<PrivateRoute roles={['admin', 'officer']}><Applicants /></PrivateRoute>} />
      <Route path="/admissions" element={<PrivateRoute roles={['admin', 'officer']}><Admissions /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  );
}
