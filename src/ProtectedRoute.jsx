import { useSelector } from "react-redux";

const ProtectedRoute = ({ children }) => {
  const {
    isAuthenticated,
    loading: authLoading,
  } = useSelector((state) => state.auth);

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Checking authentication...</p>
      </div>
    );
  }

  return isAuthenticated && children;
};

export default ProtectedRoute;
