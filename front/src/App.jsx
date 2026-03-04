import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './styles/global.css';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ItineraryPage from './pages/ItineraryPage';

function ProtectedRoute() {
  const raw = localStorage.getItem('itpUser');
  if (!raw) return <Navigate to="/" replace />;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed?.username || !parsed?.age) {
      return <Navigate to="/" replace />;
    }
    return <Outlet />;
  } catch {
    return <Navigate to="/" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/itinerary" element={<ItineraryPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
