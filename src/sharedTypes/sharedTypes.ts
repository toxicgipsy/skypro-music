export type Track = {
  _id: number;
  name: string;
  author: string;
  release_date: string;
  genre: string[];
  duration_in_seconds: number;
  album: string;
  logo: string | null;
  track_file: string;
  staredUser: number[];
};

export type FilterProps = {
  tracks: Track[];
};

export type PlaylistProps = {
  tracks: Track[];
};

export type TrackProps = {
  track: Track;
  playlist: Track[];
};

export type CenterblockProps = {
  tracks: Track[];
  title?: string;
  isLoading?: boolean;
  message?: string;
};

export type User = {
  _id: number;
  email: string;
  username: string;
};

export type TrackFilters = {
  selectedAuthors: string[];
  selectedGenres: string[];
  searchQuery: string;
  sortOrder: 'default' | 'newest' | 'oldest';
};

export type FilterKey = 'author' | 'genre';

export type FilterName = 'author' | 'year' | 'genre';

export type FilterItemProps = {
  title: string;
  onClick: () => void;
  activeFilter: FilterName | null;
  nameFilter: FilterName;
  options: string[];
  onSelect: (option: string) => void;
  selectedOptions: string[];
};
