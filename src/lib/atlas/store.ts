'use client';
// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:3712-3771 (module 4511, zustand)
import { create } from 'zustand';

interface RouteHistory {
  previousPath: string | null;
  nextPath: string | null;
  isPopStateAction: boolean;
  setIsPopStateAction(value: boolean): void;
  historyPushState(path: string): void;
}

export const usePreviousPath = create<RouteHistory>((t) => ({
  previousPath: null,
  nextPath: null,
  isPopStateAction: false,
  setIsPopStateAction: (e) => t({ isPopStateAction: e }),
  historyPushState: (e) =>
    t((t) => (t.nextPath === e ? t : { previousPath: t.nextPath, nextPath: e })),
}));
