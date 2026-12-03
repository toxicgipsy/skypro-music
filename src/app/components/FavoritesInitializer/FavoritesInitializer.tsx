'use client';

import { getFavoriteTracks } from '@/app/services/tracks/tracksApi';
import {
  initializeLikeCounts,
  setFavoritesStatus,
  setFavoriteTracks,
} from '@/store/features/trackSlice';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/store';
import withReAuth from '@/utils/withReAuth';
import { useEffect } from 'react';
import { toast } from 'react-toastify';

const FavoritesInitializer = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const access = useAppSelector((state) => state.auth.access);
  const refresh = useAppSelector((state) => state.auth.refresh);
  const store = useAppStore();

  useEffect(() => {
    let isActive = true;
    if (!user || !access || !refresh) return;
    const requestSessionVersion = store.getState().auth.sessionVersion;
    const isCurrentSession = () => {
      return store.getState().auth.sessionVersion === requestSessionVersion;
    };
    dispatch(setFavoritesStatus('loading'));
    withReAuth({
      apiFunction: getFavoriteTracks,
      access: access,
      refresh: refresh,
      dispatch,
      isCurrentSession,
      sessionVersion: requestSessionVersion,
      getAccessToken: () => store.getState().auth.access,
    })
      .then((tracks) => {
        if (isActive && isCurrentSession()) {
          dispatch(setFavoriteTracks(tracks));
          dispatch(initializeLikeCounts(tracks));
          dispatch(setFavoritesStatus('succeeded'));
        }
      })
      .catch(() => {
        if (isActive && isCurrentSession()) {
          dispatch(setFavoritesStatus('failed'));
          toast.error('Не удалось загрузить избранное. Попробуйте позже');
        }
      });
    return () => {
      isActive = false;
    };
  }, [user?._id, access, refresh, dispatch, store]);
  return null;
};

export default FavoritesInitializer;
