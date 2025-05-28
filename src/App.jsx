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
          <Route path='/meetup-planner' element={<MeetupPlansPage />} />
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
