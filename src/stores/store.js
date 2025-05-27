import { setupListeners } from "@reduxjs/toolkit/query";
import { configureStore } from "@reduxjs/toolkit";
import { journalApi } from "../api/journalApi";
import authReducer from "../slices/authSlice"

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [journalApi.reducerPath]: journalApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(journalApi.middleware),
});

setupListeners(store.dispatch);
