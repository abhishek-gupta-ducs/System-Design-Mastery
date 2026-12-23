import { useSyncExternalStore } from "react";
import {
  getAuthState,
  getDataVersion,
  subscribeAuth,
  subscribeDataVersion,
} from "../lib/cloudSync";

export function useAuth() {
  return useSyncExternalStore(subscribeAuth, getAuthState, getAuthState);
}

/** Changes whenever account data replaces what this browser had. */
export function useDataVersion() {
  return useSyncExternalStore(subscribeDataVersion, getDataVersion, getDataVersion);
}
