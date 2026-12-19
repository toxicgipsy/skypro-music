import { User } from '@/sharedTypes/sharedTypes';
import {
  authSliceReducer as reducer,
  finishAuthInitialization,
  resetAuth,
  setAccessToken,
  setAuth,
} from './authSlice';

const initialState = reducer(undefined, { type: 'init' });
const user: User = { _id: 1, email: 'alice@example.com', username: 'Alice' };
const credentials = { user, access: 'access-token', refresh: 'refresh-token' };

describe('authSlice', () => {
  test('Возвращает начальное состояние при инициализации', () => {
    expect(initialState).toEqual({
      user: null,
      access: '',
      refresh: '',
      isInitialized: false,
      sessionVersion: 0,
    });
  });

  test('Не изменяет состояние для неизвестного действия', () => {
    expect(reducer(initialState, { type: 'unknown' })).toBe(initialState);
  });

  test('Сохраняет пользователя и токены, завершает инициализацию и создаёт новую сессию', () => {
    const result = reducer(initialState, setAuth(credentials));

    expect(result).toEqual({
      ...credentials,
      isInitialized: true,
      sessionVersion: 1,
    });
    expect(initialState.user).toBeNull();
    expect(initialState.sessionVersion).toBe(0);
    expect(credentials).toEqual({
      user,
      access: 'access-token',
      refresh: 'refresh-token',
    });
  });

  test('При смене аккаунта заменяет данные и увеличивает версию сессии', () => {
    const previous = reducer(initialState, setAuth(credentials));
    const nextUser: User = {
      _id: 2,
      email: 'bob@example.com',
      username: 'Bob',
    };
    const nextCredentials = {
      user: nextUser,
      access: 'next-access',
      refresh: 'next-refresh',
    };

    expect(reducer(previous, setAuth(nextCredentials))).toEqual({
      ...nextCredentials,
      isInitialized: true,
      sessionVersion: 2,
    });
    expect(previous.user).toEqual(user);
  });

  test('Повторный вход с теми же данными также создаёт новую версию сессии', () => {
    const previous = reducer(initialState, setAuth(credentials));

    expect(reducer(previous, setAuth(credentials)).sessionVersion).toBe(2);
  });

  test('Обновляет только access, сохраняя пользователя, refresh и версию сессии', () => {
    const previous = reducer(initialState, setAuth(credentials));
    const result = reducer(previous, setAccessToken('updated-access'));

    expect(result).toEqual({ ...previous, access: 'updated-access' });
    expect(previous.access).toBe('access-token');
  });

  test('Позволяет очистить access без изменения других данных', () => {
    const previous = reducer(initialState, setAuth(credentials));

    expect(reducer(previous, setAccessToken(''))).toEqual({
      ...previous,
      access: '',
    });
  });

  test('Выход очищает пользователя и токены, сохраняя признак инициализации', () => {
    const previous = reducer(initialState, setAuth(credentials));

    expect(reducer(previous, resetAuth())).toEqual({
      user: null,
      access: '',
      refresh: '',
      isInitialized: true,
      sessionVersion: 2,
    });
    expect(previous).toEqual({
      ...credentials,
      isInitialized: true,
      sessionVersion: 1,
    });
  });

  test('Сброс пустой сессии завершает инициализацию и увеличивает её версию', () => {
    expect(reducer(initialState, resetAuth())).toEqual({
      ...initialState,
      isInitialized: true,
      sessionVersion: 1,
    });
  });

  test('Повторный выход продолжает увеличивать версию сессии', () => {
    const previous = reducer(initialState, resetAuth());

    expect(reducer(previous, resetAuth()).sessionVersion).toBe(2);
  });

  test('Завершение инициализации не меняет остальные данные', () => {
    expect(reducer(initialState, finishAuthInitialization())).toEqual({
      ...initialState,
      isInitialized: true,
    });
  });

  test('Повторное завершение инициализации сохраняет авторизованную сессию', () => {
    const previous = reducer(initialState, setAuth(credentials));

    expect(reducer(previous, finishAuthInitialization())).toEqual(previous);
  });
});
