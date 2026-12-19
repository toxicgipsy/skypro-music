import { firstTrack, tracks } from '@/test/fixtures/tracks';
import {
  addLikedTrack,
  changeLikeCount,
  finishLikeRequest,
  initializeLikeCounts,
  removeLikedTrack,
  resetFilters,
  resetPlayer,
  setCurrentPlaylist,
  setCurrentTrack,
  setFavoriteTracks,
  setFavoritesStatus,
  setFilterAuthors,
  setFilterGenres,
  setIsPlaying,
  setNextTrack,
  setPagePlaylist,
  setPreviousTrack,
  setSearchQuery,
  setSortOrder,
  startLikeRequest,
  toggleShuffle,
  trackSliceReducer as reducer,
} from './trackSlice';

const initialState = reducer(undefined, { type: 'init' });
type TrackState = ReturnType<typeof reducer>;

describe('trackSlice', () => {
  test('Инициализирует пустое состояние плеера, избранного и фильтров', () => {
    expect(initialState).toEqual({
      currentTrack: null,
      isPlaying: false,
      playlist: [],
      isShuffle: false,
      shuffledPlaylist: [],
      favoriteTracks: [],
      favoritesStatus: 'idle',
      pendingLikeIds: [],
      likeCounts: {},
      pagePlaylist: [],
      selectedAuthors: [],
      selectedGenres: [],
      searchQuery: '',
      sortOrder: 'default',
    });
  });

  test('Сохраняет состояние для неизвестного действия', () => {
    expect(reducer(initialState, { type: 'unknown' })).toBe(initialState);
  });

  test.each([
    [
      'setCurrentTrack',
      setCurrentTrack(firstTrack),
      'currentTrack',
      firstTrack,
    ],
    ['setCurrentPlaylist', setCurrentPlaylist(tracks), 'playlist', tracks],
    ['setCurrentPlaylist', setCurrentPlaylist([]), 'playlist', []],
    ['setIsPlaying', setIsPlaying(true), 'isPlaying', true],
    ['setFavoriteTracks', setFavoriteTracks(tracks), 'favoriteTracks', tracks],
    ['setPagePlaylist', setPagePlaylist(tracks), 'pagePlaylist', tracks],
    ['setSearchQuery', setSearchQuery('  Fo  '), 'searchQuery', '  Fo  '],
    ['setSortOrder', setSortOrder('newest'), 'sortOrder', 'newest'],
    ['setSortOrder', setSortOrder('oldest'), 'sortOrder', 'oldest'],
  ] as const)('%s записывает значение в %s', (_, action, key, expected) => {
    expect(reducer(initialState, action)).toEqual({
      ...initialState,
      [key]: expected,
    });
  });

  test('Сеттеры заменяют существующие значения, включая очистку списков и поиска', () => {
    const previous: TrackState = {
      ...initialState,
      currentTrack: firstTrack,
      playlist: tracks,
      favoriteTracks: tracks,
      pagePlaylist: tracks,
      searchQuery: 'Forest',
      sortOrder: 'oldest',
      isPlaying: true,
    };

    expect(reducer(previous, setCurrentTrack(tracks[1])).currentTrack).toEqual(
      tracks[1],
    );
    expect(reducer(previous, setCurrentPlaylist([])).playlist).toEqual([]);
    expect(reducer(previous, setFavoriteTracks([])).favoriteTracks).toEqual([]);
    expect(reducer(previous, setPagePlaylist([])).pagePlaylist).toEqual([]);
    expect(reducer(previous, setSearchQuery('')).searchQuery).toBe('');
    expect(reducer(previous, setSortOrder('default')).sortOrder).toBe(
      'default',
    );
    expect(reducer(previous, setIsPlaying(false)).isPlaying).toBe(false);
    expect(previous.searchQuery).toBe('Forest');
    expect(previous.playlist).toEqual(tracks);
  });

  test.each<TrackState['favoritesStatus']>([
    'idle',
    'loading',
    'succeeded',
    'failed',
  ])('Устанавливает статус избранного %s', (status) => {
    expect(
      reducer(initialState, setFavoritesStatus(status)).favoritesStatus,
    ).toBe(status);
  });

  describe('Фильтры', () => {
    test('Добавляет авторов и снимает повторный выбор только у нужного автора', () => {
      const selected = reducer(initialState, setFilterAuthors('Alice'));
      const both = reducer(selected, setFilterAuthors('Bob'));
      const remaining = reducer(both, setFilterAuthors('Alice'));

      expect(selected.selectedAuthors).toEqual(['Alice']);
      expect(both.selectedAuthors).toEqual(['Alice', 'Bob']);
      expect(remaining.selectedAuthors).toEqual(['Bob']);
      expect(
        reducer(remaining, setFilterAuthors('Bob')).selectedAuthors,
      ).toEqual([]);
      expect(initialState.selectedAuthors).toEqual([]);
    });

    test('Добавляет жанры и снимает повторный выбор, не меняя авторов', () => {
      const previous = reducer(initialState, setFilterAuthors('Alice'));
      const selected = reducer(previous, setFilterGenres('Rock'));
      const both = reducer(selected, setFilterGenres('Jazz'));
      const remaining = reducer(both, setFilterGenres('Rock'));

      expect(selected.selectedGenres).toEqual(['Rock']);
      expect(both.selectedGenres).toEqual(['Rock', 'Jazz']);
      expect(remaining.selectedGenres).toEqual(['Jazz']);
      expect(remaining.selectedAuthors).toEqual(['Alice']);
      expect(
        reducer(remaining, setFilterGenres('Jazz')).selectedGenres,
      ).toEqual([]);
    });

    test('Сбрасывает все условия, сохраняя плеер и избранное', () => {
      const previous: TrackState = {
        ...initialState,
        currentTrack: firstTrack,
        playlist: tracks,
        isPlaying: true,
        favoriteTracks: [firstTrack],
        selectedAuthors: ['Alice'],
        selectedGenres: ['Rock'],
        searchQuery: 'f',
        sortOrder: 'newest',
      };

      expect(reducer(previous, resetFilters())).toEqual({
        ...previous,
        selectedAuthors: [],
        selectedGenres: [],
        searchQuery: '',
        sortOrder: 'default',
      });
      expect(previous.selectedAuthors).toEqual(['Alice']);
    });
  });

  describe('Лайки и запросы', () => {
    test('Добавляет лайк и не создаёт дубль при повторном добавлении того же id', () => {
      const liked = reducer(initialState, addLikedTrack(firstTrack));
      const repeated = reducer(
        liked,
        addLikedTrack({ ...firstTrack, name: 'Updated' }),
      );
      const withSecond = reducer(repeated, addLikedTrack(tracks[1]));

      expect(liked.favoriteTracks).toEqual([firstTrack]);
      expect(repeated.favoriteTracks).toEqual([firstTrack]);
      expect(withSecond.favoriteTracks).toEqual([firstTrack, tracks[1]]);
      expect(initialState.favoriteTracks).toEqual([]);
    });

    test('Удаляет нужный лайк, сохраняя остальные треки', () => {
      const previous = { ...initialState, favoriteTracks: tracks };

      expect(
        reducer(previous, removeLikedTrack(firstTrack._id)).favoriteTracks,
      ).toEqual([tracks[1], tracks[2]]);
      expect(previous.favoriteTracks).toEqual(tracks);
    });

    test('Удаление неизвестного лайка и удаление из пустого списка безопасны', () => {
      expect(reducer(initialState, removeLikedTrack(999))).toEqual(
        initialState,
      );
      const previous = { ...initialState, favoriteTracks: tracks };
      expect(reducer(previous, removeLikedTrack(999))).toEqual(previous);
    });

    test('Повторный запрос лайка не дублирует id ожидающего трека', () => {
      const pending = reducer(initialState, startLikeRequest(1));
      const repeated = reducer(pending, startLikeRequest(1));
      const withSecond = reducer(repeated, startLikeRequest(2));

      expect(pending.pendingLikeIds).toEqual([1]);
      expect(repeated.pendingLikeIds).toEqual([1]);
      expect(withSecond.pendingLikeIds).toEqual([1, 2]);
    });

    test('Завершает только нужный запрос, повторное завершение безопасно', () => {
      const previous = { ...initialState, pendingLikeIds: [1, 2] };
      const finished = reducer(previous, finishLikeRequest(1));

      expect(finished.pendingLikeIds).toEqual([2]);
      expect(reducer(finished, finishLikeRequest(1))).toEqual(finished);
      expect(reducer(initialState, finishLikeRequest(1))).toEqual(initialState);
      expect(previous.pendingLikeIds).toEqual([1, 2]);
    });

    test('Инициализирует счётчики по уникальным пользователям и сохраняет существующие значения', () => {
      const previous = { ...initialState, likeCounts: { 1: 0 } };
      const input = [
        { ...firstTrack, staredUser: [1, 2] },
        { ...tracks[1], staredUser: [3, 3, 4] },
        tracks[2],
      ];

      expect(reducer(previous, initializeLikeCounts(input)).likeCounts).toEqual(
        {
          1: 0,
          2: 2,
          3: 0,
        },
      );
      expect(previous.likeCounts).toEqual({ 1: 0 });
    });

    test('Инициализация пустым списком не меняет счётчики', () => {
      expect(reducer(initialState, initializeLikeCounts([]))).toEqual(
        initialState,
      );
    });

    test('При первом изменении использует начальное количество лайков', () => {
      expect(
        reducer(
          initialState,
          changeLikeCount({
            trackId: 1,
            delta: 1,
            initialCount: 5,
          }),
        ).likeCounts,
      ).toEqual({ 1: 6 });
      expect(
        reducer(
          initialState,
          changeLikeCount({
            trackId: 1,
            delta: -1,
            initialCount: 5,
          }),
        ).likeCounts,
      ).toEqual({ 1: 4 });
    });

    test('Изменяет сохранённый счётчик, не подменяя его initialCount', () => {
      const previous = { ...initialState, likeCounts: { 1: 2, 2: 10 } };

      expect(
        reducer(
          previous,
          changeLikeCount({
            trackId: 1,
            delta: 1,
            initialCount: 99,
          }),
        ).likeCounts,
      ).toEqual({ 1: 3, 2: 10 });
      expect(
        reducer(
          previous,
          changeLikeCount({
            trackId: 1,
            delta: -1,
            initialCount: 99,
          }),
        ).likeCounts,
      ).toEqual({ 1: 1, 2: 10 });
      expect(previous.likeCounts).toEqual({ 1: 2, 2: 10 });
    });

    test('Повторное уменьшение не опускает счётчик ниже нуля', () => {
      const action = changeLikeCount({
        trackId: 1,
        delta: -1,
        initialCount: 0,
      });
      const zero = reducer(initialState, action);

      expect(zero.likeCounts[1]).toBe(0);
      expect(reducer(zero, action).likeCounts[1]).toBe(0);
      expect(
        reducer(
          zero,
          changeLikeCount({
            trackId: 1,
            delta: 1,
            initialCount: 99,
          }),
        ).likeCounts[1],
      ).toBe(1);
    });
  });

  describe('Переключение треков', () => {
    test.each([
      ['next', setNextTrack()],
      ['previous', setPreviousTrack()],
    ] as const)(
      '%s ничего не меняет без текущего трека или с пустым плейлистом',
      (_, action) => {
        const noCurrent = { ...initialState, playlist: tracks };
        const emptyPlaylist = {
          ...initialState,
          currentTrack: firstTrack,
          isPlaying: true,
        };

        expect(reducer(initialState, action)).toEqual(initialState);
        expect(reducer(noCurrent, action)).toEqual(noCurrent);
        expect(reducer(emptyPlaylist, action)).toEqual(emptyPlaylist);
      },
    );

    test('Включает следующий трек и начинает воспроизведение', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: firstTrack,
      };

      expect(reducer(previous, setNextTrack())).toEqual({
        ...previous,
        currentTrack: tracks[1],
        isPlaying: true,
      });
      expect(previous.currentTrack).toEqual(firstTrack);
    });

    test('Включает предыдущий трек и возобновляет воспроизведение', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: tracks[2],
      };

      expect(reducer(previous, setPreviousTrack())).toEqual({
        ...previous,
        currentTrack: tracks[1],
        isPlaying: true,
      });
    });

    test('На первом треке Previous сохраняет выбранный трек и состояние паузы', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: firstTrack,
      };

      expect(reducer(previous, setPreviousTrack())).toEqual(previous);
    });

    test('На последнем треке Next останавливает воспроизведение без смены трека', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: tracks[2],
        isPlaying: true,
      };

      expect(reducer(previous, setNextTrack())).toEqual({
        ...previous,
        isPlaying: false,
      });
    });

    test('В плейлисте из одного трека Previous не переключает, а Next завершает воспроизведение', () => {
      const previous = {
        ...initialState,
        playlist: [firstTrack],
        currentTrack: firstTrack,
        isPlaying: true,
      };

      expect(reducer(previous, setPreviousTrack())).toEqual(previous);
      expect(reducer(previous, setNextTrack())).toEqual({
        ...previous,
        isPlaying: false,
      });
    });

    test('Если текущего трека нет в плейлисте, Next останавливает плеер, а Previous сохраняет состояние', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: { ...firstTrack, _id: 999 },
        isPlaying: true,
      };

      expect(reducer(previous, setNextTrack())).toEqual({
        ...previous,
        isPlaying: false,
      });
      expect(reducer(previous, setPreviousTrack())).toEqual(previous);
    });

    test('В режиме shuffle использует порядок перемешанного плейлиста', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        shuffledPlaylist: [firstTrack, tracks[2], tracks[1]],
        currentTrack: firstTrack,
        isShuffle: true,
      };
      const next = reducer(previous, setNextTrack());

      expect(next.currentTrack).toEqual(tracks[2]);
      expect(next.isPlaying).toBe(true);
      expect(reducer(next, setPreviousTrack()).currentTrack).toEqual(
        firstTrack,
      );
    });

    test('В режиме shuffle не подменяет пустой перемешанный список обычным', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: firstTrack,
        isShuffle: true,
      };

      expect(reducer(previous, setNextTrack())).toEqual(previous);
      expect(reducer(previous, setPreviousTrack())).toEqual(previous);
    });

    test('Отключённый shuffle использует обычный порядок, даже если перемешанный список сохранён', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        shuffledPlaylist: [tracks[2], tracks[1], firstTrack],
        currentTrack: firstTrack,
      };

      expect(reducer(previous, setNextTrack()).currentTrack).toEqual(tracks[1]);
    });
  });

  describe('Перемешивание', () => {
    test('Ставит текущий трек первым и сохраняет состав плейлиста без дублей', () => {
      const previous = {
        ...initialState,
        playlist: tracks,
        currentTrack: tracks[1],
      };
      const result = reducer(previous, toggleShuffle());

      expect(result.isShuffle).toBe(true);
      expect(result.shuffledPlaylist[0]).toEqual(tracks[1]);
      expect(result.shuffledPlaylist.map((track) => track._id).sort()).toEqual([
        1, 2, 3,
      ]);
      expect(result.playlist).toEqual(tracks);
      expect(previous.shuffledPlaylist).toEqual([]);
      expect(result.currentTrack).toEqual(tracks[1]);
    });

    test('Без текущего трека перемешивает весь плейлист, сохраняя его состав', () => {
      const result = reducer(
        { ...initialState, playlist: tracks },
        toggleShuffle(),
      );

      expect(result.isShuffle).toBe(true);
      expect(result.shuffledPlaylist.map((track) => track._id).sort()).toEqual([
        1, 2, 3,
      ]);
      expect(result.currentTrack).toBeNull();
    });

    test('Пустой плейлист можно включить и выключить без ошибок', () => {
      const enabled = reducer(initialState, toggleShuffle());

      expect(enabled.isShuffle).toBe(true);
      expect(enabled.shuffledPlaylist).toEqual([]);
      expect(reducer(enabled, toggleShuffle())).toEqual(initialState);
    });

    test('Плейлист из одного выбранного трека не дублирует его', () => {
      const result = reducer(
        {
          ...initialState,
          playlist: [firstTrack],
          currentTrack: firstTrack,
        },
        toggleShuffle(),
      );

      expect(result.shuffledPlaylist).toEqual([firstTrack]);
    });

    test('Отключение shuffle сохраняет обычный плейлист и текущий трек', () => {
      const enabled = reducer(
        {
          ...initialState,
          playlist: tracks,
          currentTrack: firstTrack,
          isPlaying: true,
        },
        toggleShuffle(),
      );

      expect(reducer(enabled, toggleShuffle())).toEqual({
        ...enabled,
        isShuffle: false,
      });
      expect(enabled.isShuffle).toBe(true);
    });
  });

  test('resetPlayer очищает воспроизведение, избранное, запросы, счётчики и условия', () => {
    const previous: TrackState = {
      ...initialState,
      currentTrack: firstTrack,
      isPlaying: true,
      playlist: tracks,
      isShuffle: true,
      shuffledPlaylist: tracks,
      favoriteTracks: tracks,
      favoritesStatus: 'succeeded',
      pendingLikeIds: [1],
      likeCounts: { 1: 5 },
      pagePlaylist: tracks,
      selectedAuthors: ['Alice'],
      selectedGenres: ['Rock'],
      searchQuery: 'f',
      sortOrder: 'oldest',
    };

    expect(reducer(previous, resetPlayer())).toEqual(initialState);
    expect(previous.isPlaying).toBe(true);
    expect(previous.likeCounts).toEqual({ 1: 5 });
  });
});
