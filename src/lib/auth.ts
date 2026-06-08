import { writable } from 'svelte/store';

export const showLoginPopup = writable(false);
export const redirectPath = writable('/home');

let pendingAction: (() => void) | null = null;

export function handleProtectedAction(action: () => void, path?: string) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    pendingAction = action; 
    if (path) redirectPath.set(path);
    showLoginPopup.set(true);
    return;
  }

  action(); 
}

export function runPendingAction() {
  if (pendingAction) {
    pendingAction();
    pendingAction = null;
  }
}