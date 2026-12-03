'use client';

import Centerblock from '@components/Centerblock/Centerblock';
import { useEffect, useState } from 'react';
import { Track } from '@/sharedTypes/sharedTypes';
import { getTracks } from '@/app/services/tracks/tracksApi';
import { toast } from 'react-toastify';
import { initializeLikeCounts } from '@/store/features/trackSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';
import getApiErrorMessage from '@/utils/getApiErrorMessage';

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
      .catch((error: unknown) => {
        if (!active) return;
        toast.error(getApiErrorMessage(error));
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
