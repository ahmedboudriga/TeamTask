import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';

const store = configureStore({
  reducer: { auth: authReducer },
});

// Sauvegarde de la session à chaque changement
store.subscribe(() => {
  localStorage.setItem('auth', JSON.stringify(store.getState().auth));
});

export default store;
