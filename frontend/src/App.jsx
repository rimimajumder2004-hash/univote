import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import { getMe } from "./features/auth/authSlice";

import { Navbar }      from "./components/common/Navbar";
import ProtectedRoute  from "./components/common/ProtectedRoute";

import LandingPage    from "./pages/LandingPage";
import LoginPage      from "./pages/LoginPage";
import RegisterPage   from "./pages/RegisterPage";
import ElectionsPage  from "./pages/ElectionsPage";
import VotePage       from "./pages/VotePage";
import ResultsPage    from "./pages/ResultsPage";
import ProfilePage    from "./pages/ProfilePage";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => { if (token) dispatch(getMe()); }, []);

  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public */}
        <Route path="/"         element={<LandingPage />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected */}
        <Route path="/elections" element={<ProtectedRoute><ElectionsPage /></ProtectedRoute>} />
        <Route path="/vote"      element={<ProtectedRoute><VotePage /></ProtectedRoute>} />
        <Route path="/results"         element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
        <Route path="/results/:id"     element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
        <Route path="/profile"   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

        {/* Admin only */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1e2130",
            color: "#f1f5f9",
            border: "1px solid #2a2d3e",
            fontFamily: "Inter, sans-serif",
            fontSize: 14,
          },
          success: { iconTheme: { primary: "#22c55e", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />
    </BrowserRouter>
  );
}
