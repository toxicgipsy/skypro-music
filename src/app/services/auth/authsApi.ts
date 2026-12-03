import axios from 'axios';
import { BASE_URL } from '../constants';
import { User } from '@/sharedTypes/sharedTypes';

type AuthUserProps = {
  email: string;
  password: string;
};

type RegisterUserProps = {
  email: string;
  username: string;
  password: string;
};

type RegisterUserReturn = {
  message: string;
  result: User;
  success: boolean;
};

type Tokens = {
  access: string;
  refresh: string;
};

type RefreshTokenRequest = {
  refresh: string;
};

type RefreshTokenResponse = {
  access: string;
};

export const authUser = (data: AuthUserProps): Promise<User> => {
  return axios
    .post<User>(BASE_URL + '/user/login/', data, {
      headers: {
        'content-type': 'application/json',
      },
    })
    .then((response) => {
      return response.data;
    });
};

export const getTokens = (data: AuthUserProps): Promise<Tokens> => {
  return axios
    .post<Tokens>(BASE_URL + '/user/token/', data, {
      headers: {
        'content-type': 'application/json',
      },
    })
    .then((response) => response.data);
};

export const refreshToken = (
  data: RefreshTokenRequest,
): Promise<RefreshTokenResponse> => {
  return axios
    .post<RefreshTokenResponse>(BASE_URL + '/user/token/refresh/', data)
    .then((response) => response.data);
};

export const registerUser = (
  data: RegisterUserProps,
): Promise<RegisterUserReturn> => {
  return axios
    .post<RegisterUserReturn>(BASE_URL + '/user/signup/', data, {
      headers: {
        'content-type': 'application/json',
      },
    })
    .then((response) => {
      return response.data;
    });
};
