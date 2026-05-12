import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist, NetworkFirst, CacheFirst, StaleWhileRevalidate, ExpirationPlugin } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: WorkerGlobalScope & typeof globalThis;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  runtimeCaching: [
    // Supabase REST — expenses: NetworkFirst with 24-hour cache fallback
    {
      matcher: /^https:\/\/[a-z0-9]+\.supabase\.co\/rest\/v1\/expenses/,
      handler: new NetworkFirst({
        cacheName: "supabase-expenses",
        plugins: [
          new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 86400 }),
        ],
      }),
    },
    // Supabase REST — budgets: NetworkFirst
    {
      matcher: /^https:\/\/[a-z0-9]+\.supabase\.co\/rest\/v1\/budgets/,
      handler: new NetworkFirst({
        cacheName: "supabase-budgets",
        plugins: [
          new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 86400 }),
        ],
      }),
    },
    // Images and icons: CacheFirst 30 days
    {
      matcher: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
      handler: new CacheFirst({
        cacheName: "images",
        plugins: [
          new ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 }),
        ],
      }),
    },
    // Google Fonts: CacheFirst
    {
      matcher: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com/,
      handler: new CacheFirst({
        cacheName: "google-fonts",
        plugins: [
          new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 365 * 24 * 60 * 60 }),
        ],
      }),
    },
    // Default: StaleWhileRevalidate for everything else
    ...defaultCache,
  ],
});

serwist.addEventListeners();
