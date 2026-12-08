import { addLike, removeLike } from '@/app/services/tracks/tracksApi';
import { Track } from '@/sharedTypes/sharedTypes';
import {
  addLikedTrack,
  changeLikeCount,
  finishLikeRequest,
  removeLikedTrack,
  startLikeRequest,
} from '@/store/features/trackSlice';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/store';
import withReAuth from '@/utils/withReAuth';
import { toast } from 'react-toastify';

const useLikeTrack = (track: Track | null) => {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const user = useAppSelector((state) => state.auth.user);
  const access = useAppSelector((state) => state.auth.access);
  const refresh = useAppSelector((state) => state.auth.refresh);
  const favoriteTrack = useAppSelector((state) => state.tracks.favoriteTracks);
  const favoriteStatus = useAppSelector(
    (state) => state.tracks.favoritesStatus,
  );
  const pendingLikeIds = useAppSelector((state) => state.tracks.pendingLikeIds);
  const savedLikeCount = useAppSelector((state) =>
    track ? state.tracks.likeCounts[track._id] : undefined,
  );
  const likeCount =
    savedLikeCount ?? (track ? new Set(track.staredUser).size : 0);

  const isLoading = track ? pendingLikeIds.includes(track._id) : false;
  const isLiked = favoriteTrack.some((item) => item._id === track?._id);
  const toggleLike = async () => {
    if (!track || isLoading) {
      return;
    }
    const pendingLikeIds = store.getState().tracks.pendingLikeIds;
    if (pendingLikeIds.includes(track._id)) return;

    if (!user || !access || !refresh) {
      toast.error('Сначала нужно авторизоваться');
      return;
    }
    if (favoriteStatus !== 'succeeded') {
      toast.error('Избранное ещё не загружено');
      return;
    }
    const requestSessionVersion = store.getState().auth.sessionVersion;

    const isCurrentSessionVersion = () =>
      store.getState().auth.sessionVersion === requestSessionVersion;

    dispatch(startLikeRequest(track._id));
    try {
      const actionApi = isLiked ? removeLike : addLike;
      await withReAuth({
        apiFunction: (token) => actionApi(token, track._id),
        access: access,
        refresh: refresh,
        dispatch,
        isCurrentSession: isCurrentSessionVersion,
        sessionVersion: requestSessionVersion,
        getAccessToken: () => store.getState().auth.access,
      });
      if (!isCurrentSessionVersion()) return;
      if (isLiked) {
        dispatch(removeLikedTrack(track._id));
      } else {
        dispatch(addLikedTrack(track));
      }
      dispatch(
        changeLikeCount({
          trackId: track._id,
          delta: isLiked ? -1 : 1,
          initialCount: new Set(track.staredUser).size,
        }),
      );
    } catch (error) {
      if (isCurrentSessionVersion()) {
        toast.error('Не удалось изменить лайк');
      }
      return;
    } finally {
      if (isCurrentSessionVersion()) {
        dispatch(finishLikeRequest(track._id));
      }
    }
  };
  return { isLiked, isLoading, toggleLike, likeCount };
};

export default useLikeTrack;
