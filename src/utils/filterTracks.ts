import { Track, TrackFilters } from '@/sharedTypes/sharedTypes';

const filterTracks = (tracks: Track[], filters: TrackFilters): Track[] => {
  const query = filters.searchQuery.trim().toLocaleLowerCase();

  const filteredTracks = tracks.filter((track) => {
    const matchesAuthor =
      filters.selectedAuthors.length === 0 ||
      filters.selectedAuthors.includes(track.author);

    const matchesGenre =
      filters.selectedGenres.length === 0 ||
      track.genre.some((genre) => filters.selectedGenres.includes(genre));

    const matchesSearch = track.name.toLocaleLowerCase().startsWith(query);

    return matchesAuthor && matchesGenre && matchesSearch;
  });

  filteredTracks.sort((a, b) => {
    if (filters.sortOrder === 'newest') {
      const dateA = new Date(a.release_date).getTime();
      const dateB = new Date(b.release_date).getTime();

      return dateB - dateA;
    } else if (filters.sortOrder === 'oldest') {
      const dateA = new Date(a.release_date).getTime();
      const dateB = new Date(b.release_date).getTime();

      return dateA - dateB;
    }
    return 0;
  });
  return filteredTracks;
};

export default filterTracks;
