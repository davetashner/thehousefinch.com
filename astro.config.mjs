import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sanity from '@sanity/astro';
import { loadEnv } from 'vite';

// Load environment variables
const { SANITY_PROJECT_ID, SANITY_DATASET } = loadEnv(
  process.env.NODE_ENV || 'development',
  process.cwd(),
  ''
);

// https://astro.build/config
export default defineConfig({
  // Static site generation (required for S3 deployment)
  output: 'static',

  // Output to dist/ for CI/CD compatibility
  outDir: './dist',

  // Site URL (update when custom domain is configured)
  site: 'https://thehousefinch.com',

  integrations: [
    // React is required for Sanity Studio
    react(),
    sanity({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET || 'production',
      useCdn: true,
      apiVersion: '2024-01-01',
      // Enable Sanity Studio at /studio route
      studioBasePath: '/studio',
    }),
  ],

  // Vite configuration
  vite: {
    // Environment variables prefixed with PUBLIC_ are exposed to the client
    envPrefix: ['PUBLIC_', 'SANITY_'],
  },
});
