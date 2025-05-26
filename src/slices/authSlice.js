import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { supabase } from "../api/supabase";

const initialState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

// Helper function to create or fetch a user's profile
// This function will be called internally by your thunks
async function upsertUserProfile(userId) {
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

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        username: existingProfile.username,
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
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
        state.loading = false;
      })
      .addCase(getSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
  },
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

export const signInUser = createAsyncThunk(
  "auth/signInUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      const profile = await upsertUserProfile(data.user.id);

      return { ...data.user, profile };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signOutUser = createAsyncThunk(
  "auth/signOutUser",
  async (_, { rejectWithValue }) => {

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getSession = createAsyncThunk(
  "auth/getSession",
  async (_, { rejectWithValue }) => {

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();
      if (error) throw error;

      if (session) {

        const profile = await upsertUserProfile(session.user.id);

        return { ...session.user, profile };
      }
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
