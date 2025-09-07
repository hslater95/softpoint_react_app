import { countryCodeToFlagEmoji } from './utils';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ZCountryCodeRecord,
  ZFetchAccessTokenResponse,
  ZTwoFactorAuth,
  type IPostTwoFactorAuth,
  type TCountryCodeRecord,
  type TCountryKeys,
  type TFetchAccessTokenResponse,
  type TTwoFactorAuth,
} from './schema';

export async function fetchAccessToken(): Promise<TFetchAccessTokenResponse> {
  try {
    const fetchAccessTokenResponse = await fetch(
      `${
        import.meta.env.VITE_SOFTPOINT_API_ENDPOINT
      }/access_token?corporate_id=10`,
      {
        method: 'POST',
        headers: {
          'Api-Key': import.meta.env.VITE_SOFTPOINT_API_TOKEN,
        },
      },
    );
    return ZFetchAccessTokenResponse.parse(
      await fetchAccessTokenResponse.json(),
    );
  } catch (e) {
    console.log(
      e instanceof Error ? e.message : 'Unknown Error Fetching Access Token',
    );
    return { access_token: undefined };
  }
}
export async function getCountries(): Promise<TCountryCodeRecord | null> {
  const { access_token } = await fetchAccessToken();
  if (!access_token) {
    console.log('unable to retrieve access token');
    return null;
  }
  try {
    const fetchCountriesResponse = await fetch(
      `${import.meta.env.VITE_SOFTPOINT_API_ENDPOINT}/challenges/countries`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      },
    );
    const countries =
      (await fetchCountriesResponse.json()) as TCountryCodeRecord;

    for (const c of Object.entries(countries)) {
      const cc = c[0] as TCountryKeys;
      const flag = countryCodeToFlagEmoji(cc);
      countries[cc].flag = flag;
    }

    return ZCountryCodeRecord.parse(countries);
  } catch (e) {
    console.log(
      e instanceof Error ? e.message : 'Unknown Error Fetching Countries',
    );
    return null;
  }
}
export async function postTwoFactorAuth({
  phone_number,
  country_id,
}: IPostTwoFactorAuth): Promise<TTwoFactorAuth | null> {
  const { access_token } = await fetchAccessToken();
  if (!access_token) {
    console.log('unable to retrieve access token');
    return null;
  }
  try {
    const fetch2FAResponse = await fetch(
      `${
        import.meta.env.VITE_SOFTPOINT_API_ENDPOINT
      }/challenges/two_factor_auth?phone_number=${phone_number}&country_id=${country_id}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      },
    );
    return ZTwoFactorAuth.parse(await fetch2FAResponse.json());
  } catch (e) {
    console.log(
      e instanceof Error ? e.message : 'Unknown Error Fetching Countries',
    );
    return null;
  }
}
export function useAccessToken() {
  return useQuery({
    queryKey: ['accessToken'],
    queryFn: fetchAccessToken,
    retry: 1,
  });
}
export function useGetCountries() {
  return useQuery({
    queryKey: ['fetchCountries'],
    queryFn: getCountries,
    retry: 1,
  });
}
export function useTwoFactorAuth() {
  return useMutation({
    mutationKey: ['post-two-factor-auth'],
    mutationFn: postTwoFactorAuth,
    retry: 1,
  });
}
