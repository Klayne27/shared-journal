import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "./AppLayout";
import HomeJournal from "./HomeJournal";
import Settings from "./Settings";
import LoginPage from "./LoginPage";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getSession, setUser } from "./slices/authSlice";
import { supabase } from "./api/supabase";
import FormProvider from "./contexts/FormProvider";
import Bookmarks from "./Bookmarks";
import { Toaster } from "react-hot-toast";

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, loading: authLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getSession());

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      dispatch(setUser(session?.user ?? null));
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [dispatch]);

  if (authLoading && !isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-tr from-accent-pink-primary to-bg-dark">
        <p>Loading...</p>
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
