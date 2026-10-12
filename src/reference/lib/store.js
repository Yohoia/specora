'use client';
// 源行号: mirror/_pretty/_app-bf3e08aca0650d4a.js:3712-3771 (module 4511, zustand)
import { create } from 'zustand';

export const usePreviousPath = create((t) => ({
  previousPath: null,
  nextPath: null,
  isPopStateAction: false,
  setIsPopStateAction: (e) => t({ isPopStateAction: e }),
  historyPushState: (e) => t((t) => ({ previousPath: t.nextPath, nextPath: e })),
}));
