import { User } from '@/sharedTypes/sharedTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type AuthState = {
  user: User | null;
  access: string;
  refresh: string;
  isInitialized: boolean;
  sessionVersion: number;
};

const initialState: AuthState = {
  user: null,
  access: '',
  refresh: '',
  isInitialized: false,
  sessionVersion: 0,
};

export const authSlice = createSlice({
  name: 'authSlice',
  initialState,

  reducers: {
    setAuth: (
      state,
      action: PayloadAction<Pick<AuthState, 'user' | 'access' | 'refresh'>>,
    ) => {
      state.user = action.payload.user;
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
      state.isInitialized = true;
      state.sessionVersion += 1;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.access = action.payload;
    },
    resetAuth: (state) => {
      return {
        ...initialState,
        isInitialized: true,
        sessionVersion: state.sessionVersion + 1,
      };
    },
    finishAuthInitialization: (state) => {
      state.isInitialized = true;
    },
  },
});

export const { setAuth, setAccessToken, resetAuth, finishAuthInitialization } =
  authSlice.actions;
export const authSliceReducer = authSlice.reducer;
