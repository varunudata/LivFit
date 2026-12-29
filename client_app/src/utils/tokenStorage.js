import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const REFRESH_TOKEN_KEY = "livfit_mobile_refresh_token";
let memoryFallbackToken = null;

async function isSecureStoreAvailable() {
  if (Platform.OS === "web") {
    return false;
  }
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function getStoredRefreshToken() {
  try {
    if (await isSecureStoreAvailable()) {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch {
    // Fallback below
  }
  return memoryFallbackToken;
}

export async function setStoredRefreshToken(token) {
  if (!token) {
    return clearStoredRefreshToken();
  }
  memoryFallbackToken = token;
  try {
    if (await isSecureStoreAvailable()) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }
  } catch {
    // Keep memory fallback
  }
}

export async function clearStoredRefreshToken() {
  memoryFallbackToken = null;
  try {
    if (await isSecureStoreAvailable()) {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch {
    // Ignore delete failures
  }
}
