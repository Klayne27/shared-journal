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
import ProtectedRoute from "./components/common/ProtectedRoute"
import MeetupPlansPage from "./MeetupPlansPage";

// src/App.js

// ... (imports remain the same)

function App() {
  const dispatch = useDispatch();
  const {
    isAuthenticated,
    loading: authLoading,
    didInitialAuthCheck, // <-- NEW: Use this in App.js as well
  } = useSelector((state) => state.auth);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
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

  // --- REFINED INITIAL APP LOADING LOGIC ---
  // Only show the app-level loading screen if the initial authentication check
  // hasn't completed yet and we are currently in a loading state.
  // If `didInitialAuthCheck` is true, it means we've already done the first check,
  // so we can proceed to render the routes, letting ProtectedRoute handle its own loading.
  if (!didInitialAuthCheck && authLoading) { // Changed condition
      return (
          <div className="flex justify-center items-center h-screen bg-gradient-to-tr from-accent-pink-primary to-bg-dark">
              <p>Loading app...</p> {/* Differentiate message */}
          </div>
      );
  }

  // If didInitialAuthCheck is true, we render the main app and let
  // ProtectedRoute handle isAuthenticated/redirection/its own specific loading.

  return (
    <FormProvider>
      <Toaster />
      <Routes>
        <Route
          element={
            // ProtectedRoute handles its own specific loading/redirection
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomeJournal />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path='/meetup-planner' element={<MeetupPlansPage />} />
        </Route>
        <Route
          path="/login"
          element={isAuthenticated && didInitialAuthCheck ? <Navigate to="/" /> : <LoginPage />} // Added didInitialAuthCheck
        />
      </Routes>
    </FormProvider>
  );
}

export default App;
