import { User } from '@/sharedTypes/sharedTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type AuthState = {
  user: User | null;
  access: string;
  refresh: string;
};

const initialState: AuthState = {
  user: null,
  access: '',
  refresh: '',
};

export const authSlice = createSlice({
  name: 'authSlice',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<AuthState>) => {
      state.user = action.payload.user;
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.access = action.payload;
    },
    resetAuth: () => {
      return initialState;
    },
  },
});

export const { setAuth, setAccessToken, resetAuth } = authSlice.actions;
export const authSliceReducer = authSlice.reducer;
