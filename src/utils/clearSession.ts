import { resetAuth } from '@/store/features/authSlice';
import { resetPlayer } from '@/store/features/trackSlice';
import { AppDispatch } from '@/store/store';

const clearSession = (dispatch: AppDispatch): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  dispatch(resetAuth());
  dispatch(resetPlayer());
};

export default clearSession;
