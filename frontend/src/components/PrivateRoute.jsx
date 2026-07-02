import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Usage: <PrivateRoute roles={["ADMIN"]}><AdminDashboard /></PrivateRoute>
const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PrivateRoute;
