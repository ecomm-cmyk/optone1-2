import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // The security policy in public/_headers does not allow data: addresses,
    // so assets are always written as files.
    assetsInlineLimit: 0,
  },
});
