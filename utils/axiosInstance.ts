import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

function resolveHostFromExpo(): string | null {
  // Try to extract host from Expo dev server (works in Expo Go)
  const hostUri =
    (Constants as any)?.expoConfig?.hostUri ||
    (Constants as any)?.manifest2?.extra?.expoClient?.hostUri;
  if (!hostUri) return null;
  const hostPart = String(hostUri).split(":")[0];
  return hostPart || null;
}

function getBaseURL(): string {
  const fallbackPort = 8080; // đổi nếu backend chạy port khác
  let host = resolveHostFromExpo() || "localhost";

  // Android emulator cannot reach localhost of the host machine
  if (
    Platform.OS === "android" &&
    (host === "localhost" || host === "127.0.0.1")
  ) {
    host = "10.0.2.2"; // maps to host loopback on Android emulator
  }

  return `http://${host}:${fallbackPort}/api/v1/`;
}

const axiosInstance = axios.create({
  baseURL: getBaseURL(),
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export default axiosInstance;
