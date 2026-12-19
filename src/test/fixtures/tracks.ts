import { Track } from '@/sharedTypes/sharedTypes';

export const firstTrack: Track = {
  _id: 1,
  name: 'Forest',
  author: 'Alice',
  release_date: '2020-01-01',
  genre: ['Rock', 'Pop'],
  duration_in_seconds: 180,
  album: 'Album',
  logo: null,
  track_file: '/forest.mp3',
  staredUser: [],
};

export const tracks: Track[] = [
  firstTrack,
  {
    ...firstTrack,
    _id: 2,
    name: 'Sea',
    author: 'Bob',
    release_date: '2024-01-01',
    genre: ['Jazz'],
  },
  {
    ...firstTrack,
    _id: 3,
    name: 'Fire',
    release_date: '2018-01-01',
    genre: ['Rock'],
  },
];
