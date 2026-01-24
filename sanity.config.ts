import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './sanity/schemas';

// This configuration is used by Sanity Studio
// The studio is embedded in Astro at /studio route
export default defineConfig({
  name: 'thehousefinch',
  title: 'The House Finch',

  // Project ID from Sanity (Main Street Logic organization)
  projectId: '0ch49jrg',
  dataset: 'production',

  plugins: [structureTool()],

  schema: {
    types: schemaTypes,
  },
});
