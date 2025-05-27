import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useSelector((state) => state.auth);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-tr from-accent-pink-primary to-bg-dark">
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
