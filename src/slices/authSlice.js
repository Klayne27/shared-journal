import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { supabase } from "../api/supabase";

const initialState = {
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action) {
      (state.user = action.payload), (state.isAuthenticated = !!action.payload);
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signInUser.pending, (state) => {
        state.loading = true,
        state.error = null
      })
      .addCase(signInUser.fulfilled, (state, action) => {
        state.loading = false,
        state.user = action.payload,
        state.isAuthenticated = true
      }).addCase(signInUser.rejected, (state,action) => {
        state.loading = false,
        state.error = action.payload,
        state.user = null,
        state.isAuthenticated = false
      }).addCase(signOutUser.fulfilled, (state) => {
        state.loading = false,
        state.user = null,
        state.isAuthenticated = false
      }).addCase(getSession.pending, (state) => {
        state.loading = true
      }).addCase(getSession.fulfilled, (state, action) => {
        state.user = action.payload,
        state.isAuthenticated = !!action.payload,
        state.loading = false
      }).addCase(getSession.rejected, (state, action) => {
        state.loading = false,
        state.error = action.payload
      })
  },   
});

export const { setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

export const signInUser = createAsyncThunk(
  "auth/signInUser",
  async ({ email, password }, { rejectedValue }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data.user;
    } catch (error) {
      return rejectedValue(error.message);
    }
  }
);

export const signOutUser = createAsyncThunk(
  "auth/signOutUser",
  async (_, { rejectedValue }) => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return null;
    } catch (error) {
      return rejectedValue(error.message);
    }
  }
);

export const getSession = createAsyncThunk("auth/getSession", async (_, { rejectedValue }) => {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error) throw error;
    if (session) {
      return session.user;
    }
    return null;
  } catch (error) {
    return rejectedValue(error.message);
  }
});