'use client';
import Image from 'next/image';
import styles from './Navigation.module.css';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/store';
import clearSession from '@/utils/clearSession';

const Navigation = () => {
  const [isOpenNav, setOpenNav] = useState(false);
  const toggleNav = () => setOpenNav((prev) => !prev);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const handleLogout = () => {
    clearSession(dispatch);
    router.replace('/music/main');
  };

  return (
    <>
      <nav className={styles.main__nav}>
        <div className={styles.nav__logo}>
          <div className={styles.logo__image}>
            <Image
              src="/img/logo.png"
              alt="logo"
              width={133}
              height={17}
              priority
            />
          </div>
        </div>
        <button
          type="button"
          onClick={toggleNav}
          className={styles.nav__burger}
        >
          <span className={styles.burger__line} />
          <span className={styles.burger__line} />
          <span className={styles.burger__line} />
        </button>
        {isOpenNav && (
          <div className={styles.nav__menu}>
            <ul className={styles.menu__list}>
              <li className={styles.menu__item}>
                <Link href="/music/main" className={styles.menu__link}>
                  Главное
                </Link>
              </li>
              <li className={styles.menu__item}>
                <Link href="/music/favorites" className={styles.menu__link}>
                  Мой плейлист
                </Link>
              </li>
              <li className={styles.menu__item}>
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`${styles.menu__link} ${styles.menu__logout}`}
                  >
                    Выйти
                  </button>
                ) : (
                  <Link href="/auth/signin" className={styles.menu__link}>
                    Войти
                  </Link>
                )}
              </li>
            </ul>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navigation;
