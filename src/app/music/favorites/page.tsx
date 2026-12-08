'use client';

import Centerblock from '@/app/components/Centerblock/Centerblock';
import { useAppSelector } from '@/store/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const FavoritesPage = () => {
  const user = useAppSelector((state) => state.auth.user);
  const access = useAppSelector((state) => state.auth.access);
  const refresh = useAppSelector((state) => state.auth.refresh);
  const isInitialized = useAppSelector((state) => state.auth.isInitialized);
  const favoriteTracks = useAppSelector((state) => state.tracks.favoriteTracks);
  const favoritesStatus = useAppSelector(
    (state) => state.tracks.favoritesStatus,
  );
  const isAuthorized = Boolean(user && access && refresh);
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthorized) {
      router.replace('/auth/signin');
    }
    return;
  }, [isInitialized, isAuthorized, router]);
  if (!isInitialized) {
    return <Centerblock tracks={[]} title="Мой плейлист" isLoading />;
  }
  if (!isAuthorized) {
    return null;
  }
  return (
    <Centerblock
      isLoading={favoritesStatus === 'idle' || favoritesStatus === 'loading'}
      message={
        favoritesStatus === 'failed'
          ? 'Не удалось загрузить избранное'
          : undefined
      }
      tracks={favoriteTracks}
      title="Мой плейлист"
    />
  );
};

export default FavoritesPage;
