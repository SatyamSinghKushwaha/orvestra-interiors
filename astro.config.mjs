import { defineConfig } from 'astro/config';
// Pages are fetched early when a visitor hovers over or touches a link, so they open quickly
export default defineConfig({ prefetch: { prefetchAll: true, defaultStrategy: 'hover' } });
