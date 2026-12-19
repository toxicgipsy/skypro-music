import { Track, TrackFilters } from '@/sharedTypes/sharedTypes';
import filterTracks from './filterTracks';
import { firstTrack, tracks } from '@/test/fixtures/tracks';

const defaultFilters: TrackFilters = {
  selectedAuthors: [],
  selectedGenres: [],
  searchQuery: '',
  sortOrder: 'default',
};

describe('filterTracks', () => {
  test('Возвращает пустой массив для пустого списка треков', () => {
    expect(filterTracks([], defaultFilters)).toEqual([]);
  });

  test('Без условий возвращает все треки в исходном порядке', () => {
    expect(filterTracks(tracks, defaultFilters)).toEqual(tracks);
  });

  describe('Авторы, жанры и поиск', () => {
    test.each<{
      name: string;
      filters: Partial<TrackFilters>;
      expectedIds: number[];
    }>([
      {
        name: 'Оставляет треки выбранного автора',
        filters: { selectedAuthors: ['Alice'] },
        expectedIds: [1, 3],
      },
      {
        name: 'Оставляет треки любого из выбранных авторов',
        filters: { selectedAuthors: ['Alice', 'Bob'] },
        expectedIds: [1, 2, 3],
      },
      {
        name: 'Возвращает пустой список для неизвестного автора',
        filters: { selectedAuthors: ['Unknown'] },
        expectedIds: [],
      },
      {
        name: 'Оставляет треки выбранного жанра',
        filters: { selectedGenres: ['Rock'] },
        expectedIds: [1, 3],
      },
      {
        name: 'Находит жанр, даже если он не первый в списке жанров трека',
        filters: { selectedGenres: ['Pop'] },
        expectedIds: [1],
      },
      {
        name: 'Оставляет треки любого из выбранных жанров',
        filters: { selectedGenres: ['Pop', 'Jazz'] },
        expectedIds: [1, 2],
      },
      {
        name: 'Возвращает пустой список для неизвестного жанра',
        filters: { selectedGenres: ['Unknown'] },
        expectedIds: [],
      },
      {
        name: 'Ищет по началу названия',
        filters: { searchQuery: 'Fo' },
        expectedIds: [1],
      },
      {
        name: 'Ищет без учёта регистра',
        filters: { searchQuery: 'fI' },
        expectedIds: [3],
      },
      {
        name: 'Убирает пробелы по краям запроса',
        filters: { searchQuery: '  SEA  ' },
        expectedIds: [2],
      },
      {
        name: 'Находит несколько названий с одинаковым началом',
        filters: { searchQuery: 'f' },
        expectedIds: [1, 3],
      },
      {
        name: 'Находит трек по полному названию',
        filters: { searchQuery: 'Forest' },
        expectedIds: [1],
      },
      {
        name: 'Не ищет по середине названия',
        filters: { searchQuery: 'ore' },
        expectedIds: [],
      },
      {
        name: 'Не ищет по имени автора',
        filters: { searchQuery: 'Alice' },
        expectedIds: [],
      },
      {
        name: 'Возвращает пустой список при отсутствии совпадений поиска',
        filters: { searchQuery: 'Unknown' },
        expectedIds: [],
      },
      {
        name: 'Запрос из пробелов не ограничивает список',
        filters: { searchQuery: '   ' },
        expectedIds: [1, 2, 3],
      },
      {
        name: 'Одновременно учитывает автора и жанр',
        filters: { selectedAuthors: ['Alice'], selectedGenres: ['Pop'] },
        expectedIds: [1],
      },
      {
        name: 'Возвращает пустой список при несовместимых авторе и жанре',
        filters: { selectedAuthors: ['Bob'], selectedGenres: ['Rock'] },
        expectedIds: [],
      },
      {
        name: 'Одновременно учитывает автора, жанр и поиск',
        filters: {
          selectedAuthors: ['Alice'],
          selectedGenres: ['Rock'],
          searchQuery: 'fi',
        },
        expectedIds: [3],
      },
      {
        name: 'Не пропускает трек при несовпадении поиска с другими условиями',
        filters: {
          selectedAuthors: ['Alice'],
          selectedGenres: ['Rock'],
          searchQuery: 'sea',
        },
        expectedIds: [],
      },
    ])('$name', ({ filters, expectedIds }) => {
      const result = filterTracks(tracks, { ...defaultFilters, ...filters });

      expect(result.map((track) => track._id)).toEqual(expectedIds);
    });

    test('Трек без жанров доступен без ограничений и исключается при выборе жанра', () => {
      const trackWithoutGenres: Track = { ...firstTrack, genre: [] };

      expect(filterTracks([trackWithoutGenres], defaultFilters)).toEqual([
        trackWithoutGenres,
      ]);
      expect(
        filterTracks([trackWithoutGenres], {
          ...defaultFilters,
          selectedGenres: ['Rock'],
        }),
      ).toEqual([]);
    });
  });

  describe('Сортировка', () => {
    test.each<{
      sortOrder: TrackFilters['sortOrder'];
      expectedIds: number[];
    }>([
      { sortOrder: 'default', expectedIds: [1, 2, 3] },
      { sortOrder: 'newest', expectedIds: [2, 1, 3] },
      { sortOrder: 'oldest', expectedIds: [3, 1, 2] },
    ])('Сортирует в режиме $sortOrder', ({ sortOrder, expectedIds }) => {
      const result = filterTracks(tracks, { ...defaultFilters, sortOrder });

      expect(result.map((track) => track._id)).toEqual(expectedIds);
    });

    test('Учитывает месяц и день, а не только год выпуска', () => {
      const sameYearTracks: Track[] = [
        { ...firstTrack, _id: 1, release_date: '2024-03-15' },
        { ...firstTrack, _id: 2, release_date: '2024-01-20' },
        { ...firstTrack, _id: 3, release_date: '2024-03-01' },
      ];

      const result = filterTracks(sameYearTracks, {
        ...defaultFilters,
        sortOrder: 'oldest',
      });

      expect(result.map((track) => track._id)).toEqual([2, 3, 1]);
    });

    test('Сохраняет исходный порядок треков с одинаковыми датами', () => {
      const sameDateTracks = tracks.map((track) => ({
        ...track,
        release_date: '2024-01-01',
      }));

      expect(
        filterTracks(sameDateTracks, {
          ...defaultFilters,
          sortOrder: 'newest',
        }),
      ).toEqual(sameDateTracks);
    });

    test('Сортирует результат с учётом всех остальных условий', () => {
      const result = filterTracks(tracks, {
        selectedAuthors: ['Alice'],
        selectedGenres: ['Rock'],
        searchQuery: 'f',
        sortOrder: 'oldest',
      });

      expect(result.map((track) => track._id)).toEqual([3, 1]);
    });

    test('Возвращает один подходящий трек без изменений', () => {
      expect(
        filterTracks([firstTrack], {
          ...defaultFilters,
          sortOrder: 'newest',
        }),
      ).toEqual([firstTrack]);
    });
  });

  test('Не изменяет исходные треки и условия при фильтрации и сортировке', () => {
    const input = tracks.map((track) => ({
      ...track,
      genre: [...track.genre],
      staredUser: [...track.staredUser],
    }));
    const filters: TrackFilters = {
      selectedAuthors: ['Alice'],
      selectedGenres: ['Rock'],
      searchQuery: '  F  ',
      sortOrder: 'oldest',
    };

    input.forEach((track) => {
      Object.freeze(track.genre);
      Object.freeze(track.staredUser);
      Object.freeze(track);
    });
    Object.freeze(input);
    Object.freeze(filters.selectedAuthors);
    Object.freeze(filters.selectedGenres);
    Object.freeze(filters);

    const result = filterTracks(input, filters);

    expect(result).toEqual([input[2], input[0]]);
    expect(result).not.toBe(input);
    expect(input).toEqual(tracks);
    expect(filters).toEqual({
      selectedAuthors: ['Alice'],
      selectedGenres: ['Rock'],
      searchQuery: '  F  ',
      sortOrder: 'oldest',
    });
  });

  test('После сортировки вызов с default возвращает исходный порядок', () => {
    filterTracks(tracks, { ...defaultFilters, sortOrder: 'oldest' });

    expect(filterTracks(tracks, defaultFilters)).toEqual([
      tracks[0],
      tracks[1],
      tracks[2],
    ]);
  });
});
