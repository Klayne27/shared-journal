import { setupListeners } from "@reduxjs/toolkit/query";
import { configureStore } from "@reduxjs/toolkit";
import { journalApi } from "../api/journalApi";
import authReducer from "../slices/authSlice"
import persistStore from "redux-persist/es/persistStore";
import { FLUSH, PAUSE, PERSIST, persistReducer, PURGE, REGISTER, REHYDRATE } from "redux-persist";
import storage from 'redux-persist/lib/storage'; 


const persistConfig = {
  key: "root", 
  version: 1, 
  storage,
  whitelist: ["auth"],
};

export const store = configureStore({
  reducer: {
    auth: persistReducer(persistConfig, authReducer),
    [journalApi.reducerPath]: journalApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(journalApi.middleware),
});

setupListeners(store.dispatch);

export const persistor = persistStore(store);
