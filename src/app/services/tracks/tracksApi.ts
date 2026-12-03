import axios from 'axios';
import { BASE_URL } from '../constants';
import { Track } from '@/sharedTypes/sharedTypes';

type Section = {
  _id: number;
  name?: string;
  items: number[];
  owner: number[];
  __v: number;
};

type SectionResponse = {
  success: boolean;
  data: Section | null;
};

type TrackResponse = {
  success: boolean;
  data: Track[];
};

type FavoriteMutationResponse = {
  success: boolean;
  data: string;
};

export const getTracks = (): Promise<Track[]> => {
  return axios
    .get<TrackResponse>(BASE_URL + '/catalog/track/all')
    .then((response) => response.data.data);
};

export const getSelection = (id: string): Promise<Section | null> => {
  return axios
    .get<SectionResponse>(BASE_URL + `/catalog/selection/${id}/`)
    .then((response) => response.data.data);
};

export const getFavoriteTracks = (access: string): Promise<Track[]> => {
  return axios
    .get<TrackResponse>(BASE_URL + '/catalog/track/favorite/all/', {
      headers: { Authorization: `Bearer ${access}` },
    })
    .then((response) => response.data.data);
};

export const addLike = (access: string, id: number): Promise<string> => {
  return axios
    .post<FavoriteMutationResponse>(
      BASE_URL + `/catalog/track/${id}/favorite/`,
      {},
      { headers: { Authorization: `Bearer ${access}` } },
    )
    .then((response) => response.data.data);
};

export const removeLike = (access: string, id: number): Promise<string> => {
  return axios
    .delete<FavoriteMutationResponse>(
      BASE_URL + `/catalog/track/${id}/favorite/`,
      { headers: { Authorization: `Bearer ${access}` } },
    )
    .then((response) => response.data.data);
};
