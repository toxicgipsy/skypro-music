import { isAxiosError } from 'axios';

const getApiErrorMessage = (error: unknown): string => {
  if (isAxiosError<{ message?: unknown }>(error)) {
    if (!error.response) {
      return 'Не удалось связаться с сервером';
    }

    const message = error.response.data?.message;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  return 'Не удалось выполнить запрос';
};

export default getApiErrorMessage;
