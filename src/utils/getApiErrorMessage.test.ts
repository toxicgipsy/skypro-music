import { AxiosError } from 'axios';
import getApiErrorMessage from './getApiErrorMessage';

test('Возвращает общее сообщение для обычной ошибки', () => {
  const result = getApiErrorMessage(new Error('Ошибка'));
  expect(result).toBe('Не удалось выполнить запрос');
});

test('Возвращает сообщение о недоступности сервера', () => {
  const result = getApiErrorMessage(new AxiosError('Network Error'));
  expect(result).toBe('Не удалось связаться с сервером');
});

test('Возвращает сообщение сервера', () => {
  const error = {
    isAxiosError: true,
    response: {
      data: {
        message: 'Неверный пароль',
      },
    },
  };
  const result = getApiErrorMessage(error);
  expect(result).toBe('Неверный пароль');
});

test('Возвращает общее сообщение для пустовго текста', () => {
  const error = {
    isAxiosError: true,
    response: {
      data: {
        message: '',
      },
    },
  };
  const result = getApiErrorMessage(error);
  expect(result).toBe('Не удалось выполнить запрос');
});

test('Возвращает общее сообщение для текста из пробелов', () => {
  const error = {
    isAxiosError: true,
    response: {
      data: {
        message: ' ',
      },
    },
  };
  const result = getApiErrorMessage(error);
  expect(result).toBe('Не удалось выполнить запрос');
});

test('Возвращает общее сообщение для числового message', () => {
  const error = {
    isAxiosError: true,
    response: {
      data: {
        message: 123,
      },
    },
  };
  const result = getApiErrorMessage(error);
  expect(result).toBe('Не удалось выполнить запрос');
});

test('Возвращает общее сообщение при отсутствии message', () => {
  const error = {
    isAxiosError: true,
    response: {
      data: {},
    },
  };
  const result = getApiErrorMessage(error);
  expect(result).toBe('Не удалось выполнить запрос');
});
