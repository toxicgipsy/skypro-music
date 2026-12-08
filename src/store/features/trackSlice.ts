import { Track } from '@/sharedTypes/sharedTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type TrackState = {
  currentTrack: Track | null;
  isPlaying: boolean;
  playlist: Track[];
  isShuffle: boolean;
  shuffledPlaylist: Track[];
  favoriteTracks: Track[];
  favoritesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  pendingLikeIds: number[];
  likeCounts: Record<number, number>;
};

const initialState: TrackState = {
  currentTrack: null,
  isPlaying: false,
  playlist: [],
  favoriteTracks: [],
  isShuffle: false,
  shuffledPlaylist: [],
  favoritesStatus: 'idle',
  pendingLikeIds: [],
  likeCounts: {},
};

type ChangeLikeCountPayload = {
  trackId: number;
  delta: 1 | -1;
  initialCount: number;
};

const trackSlice = createSlice({
  name: 'tracks',
  initialState,
  reducers: {
    setCurrentTrack: (state, action: PayloadAction<Track>) => {
      state.currentTrack = action.payload;
    },
    resetPlayer: () => initialState,
    setCurrentPlaylist: (state, action: PayloadAction<Track[]>) => {
      state.playlist = action.payload;
    },
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setFavoriteTracks: (state, action: PayloadAction<Track[]>) => {
      state.favoriteTracks = action.payload;
    },
    setFavoritesStatus: (
      state,
      action: PayloadAction<TrackState['favoritesStatus']>,
    ) => {
      state.favoritesStatus = action.payload;
    },
    addLikedTrack: (state, action: PayloadAction<Track>) => {
      if (
        state.favoriteTracks.some((track) => track._id === action.payload._id)
      ) {
        return;
      } else {
        state.favoriteTracks = [...state.favoriteTracks, action.payload];
      }
    },
    removeLikedTrack: (state, action: PayloadAction<number>) => {
      state.favoriteTracks = state.favoriteTracks.filter(
        (track) => track._id !== action.payload,
      );
    },
    startLikeRequest: (state, action: PayloadAction<number>) => {
      if (state.pendingLikeIds.includes(action.payload)) {
        return;
      }
      state.pendingLikeIds.push(action.payload);
    },
    finishLikeRequest: (state, action: PayloadAction<number>) => {
      state.pendingLikeIds = state.pendingLikeIds.filter(
        (like) => like !== action.payload,
      );
    },
    initializeLikeCounts: (state, action: PayloadAction<Track[]>) => {
      action.payload.forEach((track) => {
        if (state.likeCounts[track._id] === undefined) {
          state.likeCounts[track._id] = new Set(track.staredUser).size;
        }
      });
    },
    changeLikeCount: (state, action: PayloadAction<ChangeLikeCountPayload>) => {
      const { trackId, delta, initialCount } = action.payload;

      const currentCount = state.likeCounts[trackId] ?? initialCount;

      state.likeCounts[trackId] = Math.max(0, currentCount + delta);
    },
    toggleShuffle: (state) => {
      if (!state.isShuffle) {
        const currentTrack = state.currentTrack;

        const remainingTracks = state.playlist.filter(
          (track) => track._id !== currentTrack?._id,
        );

        remainingTracks.sort(() => Math.random() - 0.5);

        state.shuffledPlaylist = currentTrack
          ? [currentTrack, ...remainingTracks]
          : remainingTracks;
      }
      state.isShuffle = !state.isShuffle;
    },
    setNextTrack: (state) => {
      const activePlaylist = state.isShuffle
        ? state.shuffledPlaylist
        : state.playlist;

      if (!state.currentTrack || activePlaylist.length === 0) {
        return;
      }

      const currentIndex = activePlaylist.findIndex(
        (track) => track._id === state.currentTrack?._id,
      );

      if (currentIndex === -1) {
        state.isPlaying = false;
        return;
      }

      const nextTrack = activePlaylist[currentIndex + 1];
      if (!nextTrack) {
        state.isPlaying = false;
        return;
      }

      state.currentTrack = nextTrack;
      state.isPlaying = true;
    },
    setPreviousTrack: (state) => {
      const activePlaylist = state.isShuffle
        ? state.shuffledPlaylist
        : state.playlist;

      if (!state.currentTrack || activePlaylist.length === 0) {
        return;
      }

      const currentIndex = activePlaylist.findIndex(
        (track) => track._id === state.currentTrack?._id,
      );

      if (currentIndex <= 0) {
        return;
      }

      const previousTrack = activePlaylist[currentIndex - 1];
      if (!previousTrack) {
        return;
      }

      state.currentTrack = previousTrack;
      state.isPlaying = true;
    },
  },
});

export const {
  setCurrentTrack,
  resetPlayer,
  setIsPlaying,
  setCurrentPlaylist,
  setNextTrack,
  toggleShuffle,
  setPreviousTrack,
  setFavoriteTracks,
  setFavoritesStatus,
  addLikedTrack,
  removeLikedTrack,
  startLikeRequest,
  finishLikeRequest,
  initializeLikeCounts,
  changeLikeCount,
} = trackSlice.actions;
export const trackSliceReducer = trackSlice.reducer;
