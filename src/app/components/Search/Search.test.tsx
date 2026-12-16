import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithStore } from '@/test/renderWithStore';
import { makeStore } from '@/store/store';
import { resetFilters, setSearchQuery } from '@/store/features/trackSlice';
import Search from './Search';

describe('Search', () => {
  test('Показывает сохранённый в Redux поисковый запрос', () => {
    const store = makeStore();
    store.dispatch(setSearchQuery('Forest'));

    renderWithStore(<Search />, store);

    expect(screen.getByRole('searchbox')).toHaveValue('Forest');
  });

  test('Сохраняет ввод пользователя в Redux и отображает его в поле', () => {
    const { store } = renderWithStore(<Search />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: '  FO  ' } });

    expect(store.getState().tracks.searchQuery).toBe('  FO  ');
    expect(input).toHaveValue('  FO  ');
  });

  test('Позволяет очистить поисковый запрос', () => {
    const store = makeStore();
    store.dispatch(setSearchQuery('Forest'));
    renderWithStore(<Search />, store);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });

    expect(store.getState().tracks.searchQuery).toBe('');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  test('Очищает поле при общем сбросе фильтров', () => {
    const store = makeStore();
    store.dispatch(setSearchQuery('Forest'));
    renderWithStore(<Search />, store);

    act(() => {
      store.dispatch(resetFilters());
    });

    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
