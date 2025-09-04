// src/App.jsx
// Este es el componente raíz de la aplicación
// Aquí se renderiza el componente login como pantalla principal
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./pages/Login.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import DoctorDashboard from "./pages/DoctorDashboard.jsx";
import PatientDashboard from "./pages/PatientDashboard.jsx";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Verificar si el usuario está autenticado
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse stored user:', e);
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login onLogin={handleLogin} />} />
        <Route
          path="/admin"
          element={
            user && user.role === 'administrator' ?
            <AdminDashboard onLogout={handleLogout} /> :
            <Navigate to="/" replace />
          }
        />
        <Route
          path="/doctor"
          element={
            user && user.role === 'doctor' ?
            <DoctorDashboard onLogout={handleLogout} /> :
            <Navigate to="/" replace />
          }
        />
        <Route
          path="/patient"
          element={
            user && user.role === 'patient' ?
            <PatientDashboard onLogout={handleLogout} /> :
            <Navigate to="/" replace />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
