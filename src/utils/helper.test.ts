import { Track } from '@/sharedTypes/sharedTypes';
import { firstTrack, tracks } from '@/test/fixtures/tracks';
import { formatTime, getTimePanel, getUniqueValuesByKey } from './helper';

describe('formatTime', () => {
  test.each([
    [0, '0:00'],
    [9, '0:09'],
    [10, '0:10'],
    [59, '0:59'],
    [60, '1:00'],
    [125, '2:05'],
    [125.9, '2:05'],
    [0.9, '0:00'],
    [3600, '60:00'],
  ])('Форматирует %s секунд как %s', (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected);
  });
});

describe('getTimePanel', () => {
  test.each([
    [0, 0, '0:00 / 0:00'],
    [0, 180, '0:00 / 3:00'],
    [65, 185, '1:05 / 3:05'],
    [180, 180, '3:00 / 3:00'],
    [65.8, 185.2, '1:05 / 3:05'],
  ])('Форматирует позицию %s и длительность %s', (current, total, expected) => {
    expect(getTimePanel(current, total)).toBe(expected);
  });
});

describe('getUniqueValuesByKey', () => {
  test('Возвращает пустой массив авторов для пустого списка', () => {
    expect(getUniqueValuesByKey([], 'author')).toEqual([]);
  });

  test('Возвращает пустой массив жанров для пустого списка', () => {
    expect(getUniqueValuesByKey([], 'genre')).toEqual([]);
  });

  test('Убирает повторяющихся авторов, сохраняя порядок появления', () => {
    expect(getUniqueValuesByKey(tracks, 'author')).toEqual(['Alice', 'Bob']);
  });

  test('Объединяет жанры всех треков и удаляет повторы', () => {
    expect(getUniqueValuesByKey(tracks, 'genre')).toEqual([
      'Rock',
      'Pop',
      'Jazz',
    ]);
  });

  test('Пропускает пустые жанры и повторения внутри одного трека', () => {
    const input = [
      { ...firstTrack, genre: ['', 'Rock', 'Rock', 'Pop', ''] },
      { ...firstTrack, genre: [] },
    ];

    expect(getUniqueValuesByKey(input, 'genre')).toEqual(['Rock', 'Pop']);
  });

  test('Пропускает автора неверного типа в повреждённых данных API', () => {
    const invalidTrack = { ...firstTrack, author: null } as unknown as Track;

    expect(getUniqueValuesByKey([invalidTrack, firstTrack], 'author')).toEqual([
      'Alice',
    ]);
  });

  test('Не изменяет исходные треки при извлечении жанров', () => {
    const genre = ['Rock', 'Rock', 'Pop'];
    const input = [{ ...firstTrack, genre }];
    Object.freeze(genre);
    Object.freeze(input[0]);
    Object.freeze(input);

    expect(getUniqueValuesByKey(input, 'genre')).toEqual(['Rock', 'Pop']);
    expect(input[0].genre).toEqual(['Rock', 'Rock', 'Pop']);
  });
});
