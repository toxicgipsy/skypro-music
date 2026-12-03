import { refreshToken } from '@/app/services/auth/authsApi';
import { AppDispatch } from '@/store/store';

const refreshRequests = new WeakMap<
  AppDispatch,
  Map<number, Promise<{ access: string }>>
>();

const getSharedRefresh = (
  dispatch: AppDispatch,
  sessionVersion: number,
  refresh: string,
): Promise<{ access: string }> => {
  let sessionRequests = refreshRequests.get(dispatch);
  if (!sessionRequests) {
    sessionRequests = new Map();
    refreshRequests.set(dispatch, sessionRequests);
  }

  const existingRequest = sessionRequests.get(sessionVersion);
  if (existingRequest) {
    return existingRequest;
  }

  const request = refreshToken({ refresh }).finally(() => {
    sessionRequests.delete(sessionVersion);
  });

  sessionRequests.set(sessionVersion, request);
  return request;
};

export default getSharedRefresh;
