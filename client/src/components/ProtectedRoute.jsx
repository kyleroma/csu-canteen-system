import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const HOME = { STUDENT: "/", VENDOR: "/vendor", ADMIN: "/admin" };

export default function ProtectedRoute({ children, allow }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rice-50 text-kape-700/60 text-sm">
        Loading…
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allow && !allow.includes(user.role)) {
    const home = HOME[user.role];
    if (!home) return <Navigate to="/login" replace />;
    return <Navigate to={home} replace />;
  }

  return children;
}
