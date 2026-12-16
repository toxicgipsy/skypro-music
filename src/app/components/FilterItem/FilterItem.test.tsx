import { fireEvent, render, screen } from '@testing-library/react';
import { FilterItemProps } from '@/sharedTypes/sharedTypes';
import FilterItem from './FilterItem';

const createProps = (): FilterItemProps => ({
  title: 'исполнителю',
  onClick: jest.fn(),
  activeFilter: null,
  nameFilter: 'author',
  options: ['Alice', 'Bob'],
  onSelect: jest.fn(),
  selectedOptions: [],
});

describe('FilterItem', () => {
  test('Показывает кнопку и скрывает пункты закрытого фильтра', () => {
    render(<FilterItem {...createProps()} />);

    expect(screen.getByRole('button', { name: 'исполнителю' })).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  test('Вызывает обработчик открытия по нажатию кнопки', () => {
    const props = createProps();
    render(<FilterItem {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'исполнителю' }));

    expect(props.onClick).toHaveBeenCalledTimes(1);
  });

  test('Показывает все пункты открытого фильтра', () => {
    render(<FilterItem {...createProps()} activeFilter="author" />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Alice')).toBeVisible();
    expect(screen.getByText('Bob')).toBeVisible();
    expect(screen.getByRole('button')).toHaveClass('active');
  });

  test('Скрывает список, когда открыт другой фильтр', () => {
    render(<FilterItem {...createProps()} activeFilter="genre" />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).not.toHaveClass('active');
  });

  test('Передаёт выбранное значение в обработчик', () => {
    const props = createProps();
    render(<FilterItem {...props} activeFilter="author" />);

    fireEvent.click(screen.getByText('Bob'));

    expect(props.onSelect).toHaveBeenCalledTimes(1);
    expect(props.onSelect).toHaveBeenCalledWith('Bob');
    expect(props.onClick).not.toHaveBeenCalled();
  });

  test('Подсвечивает выбранный пункт и обновляет подсветку при снятии выбора', () => {
    const props = createProps();
    const { rerender } = render(
      <FilterItem
        {...props}
        activeFilter="author"
        selectedOptions={['Alice']}
      />,
    );

    expect(screen.getByText('Alice')).toHaveClass('selected');
    expect(screen.getByText('Bob')).not.toHaveClass('selected');

    rerender(
      <FilterItem {...props} activeFilter="author" selectedOptions={[]} />,
    );

    expect(screen.getByText('Alice')).not.toHaveClass('selected');
  });

  test('Корректно отображает открытый фильтр без доступных пунктов', () => {
    render(
      <FilterItem {...createProps()} activeFilter="author" options={[]} />,
    );

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
