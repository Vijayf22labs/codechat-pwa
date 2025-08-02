// Service worker cache names
const CACHE_NAMES = {
  TOKEN_CACHE: "token-cache",
  MAIN_CACHE: "my-cache-v1",
};

// Make it available to service worker
self.CACHE_NAMES = CACHE_NAMES;
