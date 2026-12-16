'use client';

import classNames from 'classnames';
import styles from './Search.module.css';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { setSearchQuery } from '@/store/features/trackSlice';

const Search = () => {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.tracks.searchQuery);

  const onSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(e.target.value));
  };

  return (
    <div className={classNames(styles.centerblock__search)}>
      <svg className={styles.search__svg}>
        <use href="/img/icon/sprite.svg#icon-search" />
      </svg>
      <input
        className={styles.search__text}
        type="search"
        placeholder="Поиск"
        name="search"
        onChange={onSearchInput}
        value={searchQuery}
      />
    </div>
  );
};

export default Search;
