import { createSlice } from '@reduxjs/toolkit';

// Lecture de la session au démarrage
const loadSession = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('auth'));
    if (saved?.token && saved?.user) return saved;
  } catch {
    // Valeur illisible : on repart sans session
  }
  return { token: null, user: null };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: loadSession,
  reducers: {
    setCredentials: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
