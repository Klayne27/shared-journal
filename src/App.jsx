import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { getSession, setUser } from "./slices/authSlice";
import { useEffect } from "react";
import { supabase } from "./api/supabase";
import { Toaster } from "react-hot-toast";
import FormProvider from "./contexts/FormProvider";
import AppLayout from "./pages/AppLayout";
import HomeJournal from "./pages/HomeJournal";
import Settings from "./pages/Settings";
import LoginPage from "./pages/LoginPage";
import Bookmarks from "./pages/Bookmarks";
import MeetupPlansPage from "./pages/MeetupPlansPage"
import ProtectedRoute from "./components/common/ProtectedRoute"

function App() {
  const dispatch = useDispatch();
  const {
    isAuthenticated,
    loading: authLoading,
    didInitialAuthCheck,
  } = useSelector((state) => state.auth);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        dispatch(setUser(null));
      } else if (session) {
        dispatch(getSession());
      } else {
        dispatch(setUser(null));
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [dispatch]);

  if (!didInitialAuthCheck && authLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-tr from-accent-pink-primary to-bg-dark">
        <p>Loading app...</p>
      </div>
    );
  }

  return (
    <FormProvider>
      <Toaster />
      <Routes>
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomeJournal />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/date-plans" element={<MeetupPlansPage />} />
        </Route>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" /> : <LoginPage />}
        />
      </Routes>
    </FormProvider>
  );
}

export default App;
