import { fireEvent, screen, within } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { PlaylistProps } from '@/sharedTypes/sharedTypes';
import { tracks } from '@/test/fixtures/tracks';
import { renderWithStore } from '@/test/renderWithStore';
import Centerblock from './Centerblock';

jest.mock('next/navigation', () => ({ usePathname: jest.fn() }));

jest.mock('../Playlist/Playlist', () => ({
  __esModule: true,
  default: ({ tracks }: PlaylistProps) => (
    <ul aria-label="Результаты поиска">
      {tracks.map((track) => (
        <li key={track._id}>{track.name}</li>
      ))}
    </ul>
  ),
}));

const getResultNames = () => {
  const list = screen.getByRole('list', { name: 'Результаты поиска' });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent);
};

beforeEach(() => {
  jest.mocked(usePathname).mockReturnValue('/music/main');
});

describe('Centerblock', () => {
  test('Закрывает фильтр при повторном нажатии на его кнопку', () => {
    renderWithStore(<Centerblock tracks={tracks} />);
    const button = screen.getByRole('button', { name: 'исполнителю' });

    fireEvent.click(button);
    expect(screen.getByText('Alice')).toBeVisible();

    fireEvent.click(button);
    expect(screen.queryByText('Alice')).not.toBeInTheDocument();
    expect(button).not.toHaveClass('active');
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
  });

  test('Показывает исходные треки и заголовок по умолчанию', () => {
    renderWithStore(<Centerblock tracks={tracks} />);

    expect(screen.getByRole('heading', { name: 'Треки' })).toBeVisible();
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
  });

  test('Использует заголовок страницы подборки', () => {
    renderWithStore(<Centerblock tracks={tracks} title="Подборка дня" />);

    expect(screen.getByRole('heading', { name: 'Подборка дня' })).toBeVisible();
  });

  test('Во время загрузки показывает скелетоны вместо треков и фильтров', () => {
    renderWithStore(<Centerblock tracks={tracks} isLoading />);

    expect(
      screen.getByRole('status', { name: 'Загрузка треков' }),
    ).toBeVisible();
    expect(screen.getByLabelText('Загрузка фильтров')).toBeVisible();
    expect(screen.queryByText('Forest')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'жанру' }),
    ).not.toBeInTheDocument();
  });

  test('Показывает ошибку загрузки вместо списка и сообщения о пустом результате', () => {
    renderWithStore(
      <Centerblock tracks={[]} message="Не удалось загрузить треки" />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Не удалось загрузить треки',
    );
    expect(screen.queryByText('Нет подходящих треков')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('list', { name: 'Результаты поиска' }),
    ).not.toBeInTheDocument();
  });

  test('Показывает сообщение при пустом исходном списке', () => {
    renderWithStore(<Centerblock tracks={[]} />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Нет подходящих треков',
    );
  });

  test('Поиск отбирает названия с нужным началом и восстанавливает список после очистки', () => {
    renderWithStore(<Centerblock tracks={tracks} />);
    const input = screen.getByRole('searchbox');

    fireEvent.change(input, { target: { value: '  fI  ' } });
    expect(getResultNames()).toEqual(['Fire']);

    fireEvent.change(input, { target: { value: 'unknown' } });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Нет подходящих треков',
    );

    fireEvent.change(input, { target: { value: '' } });
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
    expect(screen.queryByText('Нет подходящих треков')).not.toBeInTheDocument();
  });

  test('Позволяет выбирать нескольких авторов и снимать выбор', () => {
    renderWithStore(<Centerblock tracks={tracks} />);

    fireEvent.click(screen.getByRole('button', { name: 'исполнителю' }));
    fireEvent.click(screen.getByText('Alice'));
    expect(getResultNames()).toEqual(['Forest', 'Fire']);
    expect(screen.getByText('Alice')).toHaveClass('selected');
    expect(screen.getByText('Bob')).toBeVisible();

    fireEvent.click(screen.getByText('Bob'));
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);

    fireEvent.click(screen.getByText('Alice'));
    expect(getResultNames()).toEqual(['Sea']);
    expect(screen.getByText('Alice')).not.toHaveClass('selected');

    fireEvent.click(screen.getByText('Bob'));
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
  });

  test('Варианты жанров берёт из исходных треков и позволяет снимать выбор', () => {
    renderWithStore(<Centerblock tracks={tracks} />);

    fireEvent.click(screen.getByRole('button', { name: 'жанру' }));
    fireEvent.click(screen.getByText('Rock'));
    expect(getResultNames()).toEqual(['Forest', 'Fire']);
    expect(screen.getByText('Jazz')).toBeVisible();

    fireEvent.click(screen.getByText('Jazz'));
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);

    fireEvent.click(screen.getByText('Rock'));
    expect(getResultNames()).toEqual(['Sea']);

    fireEvent.click(screen.getByText('Jazz'));
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
  });

  test('Комбинирует автора, жанр, поиск и сортировку', () => {
    renderWithStore(<Centerblock tracks={tracks} />);

    fireEvent.click(screen.getByRole('button', { name: 'исполнителю' }));
    fireEvent.click(screen.getByText('Alice'));
    fireEvent.click(screen.getByRole('button', { name: 'жанру' }));
    fireEvent.click(screen.getByText('Rock'));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'f' } });
    fireEvent.click(screen.getByRole('button', { name: 'году выпуска' }));
    fireEvent.click(screen.getByText('Сначала старые'));

    expect(getResultNames()).toEqual(['Fire', 'Forest']);

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'sea' },
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Нет подходящих треков',
    );
  });

  test('Меняет порядок сортировки и возвращает исходный порядок', () => {
    renderWithStore(<Centerblock tracks={tracks} />);

    fireEvent.click(screen.getByRole('button', { name: 'году выпуска' }));
    fireEvent.click(screen.getByText('Сначала новые'));
    expect(getResultNames()).toEqual(['Sea', 'Forest', 'Fire']);
    expect(screen.getByText('Сначала новые')).toHaveClass('selected');

    fireEvent.click(screen.getByText('Сначала старые'));
    expect(getResultNames()).toEqual(['Fire', 'Forest', 'Sea']);

    fireEvent.click(screen.getByText('По умолчанию'));
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
    expect(screen.getByText('По умолчанию')).toHaveClass('selected');
    expect(screen.getByText('Сначала новые')).not.toHaveClass('selected');
  });

  test('Сохраняет условия при обновлении треков на той же странице', () => {
    const { rerender } = renderWithStore(<Centerblock tracks={tracks} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'f' } });

    rerender(<Centerblock tracks={[...tracks]} />);

    expect(screen.getByRole('searchbox')).toHaveValue('f');
    expect(getResultNames()).toEqual(['Forest', 'Fire']);
  });

  test('При смене страницы сбрасывает все условия, очищает поиск и закрывает меню', () => {
    const { store, rerender } = renderWithStore(
      <Centerblock tracks={tracks} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'исполнителю' }));
    fireEvent.click(screen.getByText('Alice'));
    fireEvent.click(screen.getByRole('button', { name: 'жанру' }));
    fireEvent.click(screen.getByText('Rock'));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'f' } });
    fireEvent.click(screen.getByRole('button', { name: 'году выпуска' }));
    fireEvent.click(screen.getByText('Сначала старые'));

    jest.mocked(usePathname).mockReturnValue('/music/category/2');
    rerender(<Centerblock tracks={tracks} title="Подборка" />);

    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(getResultNames()).toEqual(['Forest', 'Sea', 'Fire']);
    expect(screen.queryByText('Сначала старые')).not.toBeInTheDocument();
    expect(store.getState().tracks).toMatchObject({
      selectedAuthors: [],
      selectedGenres: [],
      searchQuery: '',
      sortOrder: 'default',
    });
  });
});
