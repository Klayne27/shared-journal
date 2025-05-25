import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { supabase } from "../api/supabase";


const initialState = {
  user: null, // This will now hold user + profile data
  loading: false,
  error: null,
  isAuthenticated: false,
};

// Helper function to create or fetch a user's profile
// This function will be called internally by your thunks
async function upsertUserProfile(userId, email) {
  // Fetch existing profile first
  const { data: existingProfile, error: fetchError } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", userId)
    .single();

  if (fetchError && fetchError.code !== "PGRST116") {
    // PGRST116 means no rows found (profile doesn't exist)
    console.error("Error fetching existing profile:", fetchError);
    throw fetchError;
  }

  let usernameToUse = email.split("@")[0]; // Default from email

  if (existingProfile && existingProfile.username) {
    usernameToUse = existingProfile.username; // Use existing username if found
  }
  // If there's no existing profile OR if the existing profile had a null/empty username,
  // then usernameToUse will remain the email part.

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        username: usernameToUse, // <--- Use the determined username here
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error) {
    console.error("Error upserting user profile:", error);
    throw error;
  }
  return profile;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signInUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signInUser.fulfilled, (state, action) => {
        state.loading = false;
        // The action.payload now contains the user object combined with profile
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signInUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(signOutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(getSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSession.fulfilled, (state, action) => {
        // The action.payload now contains the user object combined with profile
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
        state.loading = false;
      })
      .addCase(getSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

export const signInUser = createAsyncThunk(
  "auth/signInUser",
  async ({ email, password }, { rejectWithValue }) => {
    // Corrected rejectedValue to rejectWithValue
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      // After successful sign-in, ensure profile exists and fetch it
      const profile = await upsertUserProfile(data.user.id, data.user.email);
      // Return user object combined with profile data
      return { ...data.user, profile };
    } catch (error) {
      return rejectWithValue(error.message); // Corrected rejectedValue
    }
  }
);

export const signOutUser = createAsyncThunk(
  "auth/signOutUser",
  async (_, { rejectWithValue }) => {
    // Corrected rejectedValue to rejectWithValue
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return null;
    } catch (error) {
      return rejectWithValue(error.message); // Corrected rejectedValue
    }
  }
);

export const getSession = createAsyncThunk(
  "auth/getSession",
  async (_, { rejectWithValue }) => {
    // Corrected rejectedValue
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();
      if (error) throw error;

      if (session) {
        // If session exists, fetch or create the user's profile
        const profile = await upsertUserProfile(session.user.id, session.user.email);
        // Return user object combined with profile data
        return { ...session.user, profile };
      }
      return null;
    } catch (error) {
      return rejectWithValue(error.message); // Corrected rejectedValue
    }
  }
);