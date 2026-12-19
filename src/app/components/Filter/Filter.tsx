'use client';

import classNames from 'classnames';
import styles from './Filter.module.css';
import { useState } from 'react';
import { FilterName, FilterProps } from '@/sharedTypes/sharedTypes';
import FilterItem from '../FilterItem/FilterItem';
import { getUniqueValuesByKey } from '@/utils/helper';
import {
  setFilterAuthors,
  setFilterGenres,
  setSortOrder,
} from '@/store/features/trackSlice';
import { useAppDispatch, useAppSelector } from '@/store/store';

const Filter = ({ tracks }: FilterProps) => {
  const [activeFilter, setActiveFilter] = useState<FilterName | null>(null);
  const toggleFilter = (nameFilter: FilterName) => {
    setActiveFilter((previousFilter) => {
      if (previousFilter === nameFilter) {
        return null;
      } else {
        return nameFilter;
      }
    });
  };
  const authors = getUniqueValuesByKey(tracks, 'author');
  const genres = getUniqueValuesByKey(tracks, 'genre');
  const yearOptions = ['По умолчанию', 'Сначала новые', 'Сначала старые'];
  const dispatch = useAppDispatch();
  const onSelectAuthor = (author: string) => {
    dispatch(setFilterAuthors(author));
  };
  const onSelectGenre = (genres: string) => {
    dispatch(setFilterGenres(genres));
  };
  const onSelectYear = (option: string) => {
    if (option === 'Сначала новые') {
      dispatch(setSortOrder('newest'));
    } else if (option === 'Сначала старые') {
      dispatch(setSortOrder('oldest'));
    } else {
      dispatch(setSortOrder('default'));
    }
  };
  const selectedAuthors = useAppSelector(
    (state) => state.tracks.selectedAuthors,
  );
  const selectedGenres = useAppSelector((state) => state.tracks.selectedGenres);
  const sortOrder = useAppSelector((state) => state.tracks.sortOrder);
  const selectedYear =
    sortOrder === 'newest'
      ? 'Сначала новые'
      : sortOrder === 'oldest'
        ? 'Сначала старые'
        : 'По умолчанию';

  return (
    <div className={classNames(styles.centerblock__filter)}>
      <div className={styles.filter__title}>Искать по:</div>
      <FilterItem
        title="исполнителю"
        onClick={() => toggleFilter('author')}
        activeFilter={activeFilter}
        nameFilter="author"
        options={authors}
        onSelect={onSelectAuthor}
        selectedOptions={selectedAuthors}
      />
      <FilterItem
        title="году выпуска"
        onClick={() => toggleFilter('year')}
        activeFilter={activeFilter}
        nameFilter="year"
        options={yearOptions}
        onSelect={onSelectYear}
        selectedOptions={[selectedYear]}
      />
      <FilterItem
        title="жанру"
        onClick={() => toggleFilter('genre')}
        activeFilter={activeFilter}
        nameFilter="genre"
        options={genres}
        onSelect={onSelectGenre}
        selectedOptions={selectedGenres}
      />
    </div>
  );
};

export default Filter;
