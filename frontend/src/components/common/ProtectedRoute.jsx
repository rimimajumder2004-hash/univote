import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, token } = useSelector((s) => s.auth);
  if (!token || !user)              return <Navigate to="/login"     replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/elections" replace />;
  return children;
};

export default ProtectedRoute;
