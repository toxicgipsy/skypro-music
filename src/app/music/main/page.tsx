'use client';

import Centerblock from '@components/Centerblock/Centerblock';
import { useEffect, useState } from 'react';
import { Track } from '@/sharedTypes/sharedTypes';
import { AxiosError } from 'axios';
import { getTracks } from '@/app/services/tracks/tracksApi';
import { toast } from 'react-toastify';
import { initializeLikeCounts } from '@/store/features/trackSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';

const Home = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useAppDispatch();
  const sessionVersion = useAppSelector((state) => state.auth.sessionVersion);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    getTracks()
      .then((response) => {
        if (!active) return;
        setTracks(response);
        dispatch(initializeLikeCounts(response));
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof AxiosError) {
          if (error.response) {
            toast.error(
              error.response.data?.message || 'Не удалось выполнить запрос',
            );
          } else if (error.request) {
            toast.error('Не удалось связаться с сервером');
          } else {
            toast.error('Неизвестная ошибка');
          }
        } else {
          toast.error('Неизвестная ошибка');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch, sessionVersion]);
  return (
    <>
      <Centerblock tracks={tracks} isLoading={isLoading} />
    </>
  );
};

export default Home;
