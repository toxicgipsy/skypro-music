'use client';

import { useRef } from 'react';
import { type AppStore, makeStore } from './store';
import { Provider } from 'react-redux';
import AuthInitializer from '@/app/components/AuthInitializer/AuthInitializer';
import FavoritesInitializer from '@/app/components/FavoritesInitializer/FavoritesInitializer';

export default function ReduxProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  return (
    <Provider store={storeRef.current}>
      <AuthInitializer />
      <FavoritesInitializer />
      {children}
    </Provider>
  );
}
