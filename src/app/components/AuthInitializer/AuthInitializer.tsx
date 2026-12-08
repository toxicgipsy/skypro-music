'use client';

import { finishAuthInitialization, setAuth } from '@/store/features/authSlice';
import { useAppDispatch } from '@/store/store';
import { useEffect } from 'react';

const AuthInitializer = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      const access = localStorage.getItem('access');
      const refresh = localStorage.getItem('refresh');
      if (!savedUser || !access || !refresh) return;
      const parsedUser: unknown = JSON.parse(savedUser);
      if (
        parsedUser !== null &&
        typeof parsedUser === 'object' &&
        '_id' in parsedUser &&
        typeof parsedUser._id === 'number' &&
        'email' in parsedUser &&
        typeof parsedUser.email === 'string' &&
        'username' in parsedUser &&
        typeof parsedUser.username === 'string'
      ) {
        const user = {
          _id: parsedUser._id,
          email: parsedUser.email,
          username: parsedUser.username,
        };
        dispatch(setAuth({ user, access, refresh }));
        return;
      }
      localStorage.removeItem('user');
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
    } catch (error) {
      localStorage.removeItem('user');
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
    } finally {
      dispatch(finishAuthInitialization());
    }
  }, [dispatch]);

  return null;
};

export default AuthInitializer;
