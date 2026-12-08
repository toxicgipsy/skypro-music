import { setAccessToken } from '@/store/features/authSlice';
import { AppDispatch } from '@/store/store';
import { AxiosError } from 'axios';
import clearSession from './clearSession';
import getSharedRefresh from './getShareRefresh';

type WithReAuthParams<T> = {
  apiFunction: (access: string) => Promise<T>;
  access: string;
  refresh: string;
  dispatch: AppDispatch;
  isCurrentSession: () => boolean;
  sessionVersion: number;
  getAccessToken: () => string;
};

const withReAuth = async <T>({
  apiFunction,
  access,
  refresh,
  dispatch,
  isCurrentSession,
  sessionVersion,
  getAccessToken,
}: WithReAuthParams<T>): Promise<T> => {
  if (!isCurrentSession()) {
    throw new Error('Сессия изменена');
  }
  try {
    const authAccess = await apiFunction(access);
    if (!isCurrentSession()) {
      throw new Error('Сессия изменена');
    }
    return authAccess;
  } catch (error) {
    if (!isCurrentSession()) {
      throw new Error('Сессия изменена');
    }
    if (error instanceof AxiosError && error.response?.status === 401) {
      try {
        let nextAccess = getAccessToken();
        if (nextAccess === access) {
          const tokens = await getSharedRefresh(
            dispatch,
            sessionVersion,
            refresh,
          );

          if (!isCurrentSession()) {
            throw new Error('Сессия изменена');
          }

          nextAccess = tokens.access;
          localStorage.setItem('access', nextAccess);
          dispatch(setAccessToken(nextAccess));
        }
        const result = await apiFunction(nextAccess);
        if (!isCurrentSession()) {
          throw new Error('Сессия изменена');
        }
        return result;
      } catch (refreshError) {
        if (
          refreshError instanceof AxiosError &&
          refreshError.response?.status === 401
        ) {
          isCurrentSession() && clearSession(dispatch);
        }
        throw refreshError;
      }
    }
    throw error;
  }
};

export default withReAuth;
