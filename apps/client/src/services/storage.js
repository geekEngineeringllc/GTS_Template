import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN: '@shop_access_token',
  REFRESH_TOKEN: '@shop_refresh_token',
  USER: '@shop_user',
  TENANT_SLUG: '@shop_tenant_slug'
};

export const saveTokens = async (accessToken, refreshToken) => {
  try {
    await AsyncStorage.setItem(KEYS.ACCESS_TOKEN, accessToken);
    await AsyncStorage.setItem(KEYS.REFRESH_TOKEN, refreshToken);
  } catch (error) {
    console.error('Error saving tokens:', error);
  }
};

export const getToken = async () => {
  try {
    return await AsyncStorage.getItem(KEYS.ACCESS_TOKEN);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const getRefreshToken = async () => {
  try {
    return await AsyncStorage.getItem(KEYS.REFRESH_TOKEN);
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

export const clearTokens = async () => {
  try {
    await AsyncStorage.multiRemove([KEYS.ACCESS_TOKEN, KEYS.REFRESH_TOKEN, KEYS.USER]);
  } catch (error) {
    console.error('Error clearing tokens:', error);
  }
};

export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  } catch (error) {
    console.error('Error saving user:', error);
  }
};

export const getUser = async () => {
  try {
    const user = await AsyncStorage.getItem(KEYS.USER);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
};

export const saveTenantSlug = async (slug) => {
  try {
    await AsyncStorage.setItem(KEYS.TENANT_SLUG, slug);
  } catch (error) {
    console.error('Error saving tenant slug:', error);
  }
};

export const getTenantSlug = async () => {
  try {
    return await AsyncStorage.getItem(KEYS.TENANT_SLUG);
  } catch (error) {
    console.error('Error getting tenant slug:', error);
    return null;
  }
};
