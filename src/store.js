import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice"
import { journalApi } from "./api/journalApi";
import { setupListeners } from "@reduxjs/toolkit/query";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [journalApi.reducerPath]: journalApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(journalApi.middleware),
});

setupListeners(store.dispatch);
