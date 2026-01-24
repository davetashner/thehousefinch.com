import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sanity from '@sanity/astro';

// Sanity configuration
// Project ID is public (exposed in client-side JS), so hardcoding is safe
const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || '0ch49jrg';
const SANITY_DATASET = process.env.SANITY_DATASET || 'production';

// Base path for staging deployments (e.g., /pr-17)
const BASE_PATH = process.env.BASE_PATH || '';

// https://astro.build/config
export default defineConfig({
  // Static site generation (required for S3 deployment)
  output: 'static',

  // Output to dist/ for CI/CD compatibility
  outDir: './dist',

  // Site URL (update when custom domain is configured)
  site: 'https://thehousefinch.com',

  // Base path for staging subdirectory deployments
  base: BASE_PATH,

  integrations: [
    // React is required for Sanity Studio
    react(),
    sanity({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET,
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
