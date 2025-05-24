import { useSelector } from "react-redux";
// import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const {
    isAuthenticated,
    // user,
    loading: authLoading,
  } = useSelector((state) => state.auth); 
  // const location = useLocation(); 

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Checking authentication...</p>
      </div>
    );
  }

  // if (!isAuthenticated && !user) {
  //   return <Navigate to="/login" state={{ from: location }} replace />;
  // }

  return isAuthenticated && children;
};

export default ProtectedRoute;
