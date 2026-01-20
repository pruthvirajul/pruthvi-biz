import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      // map aliases to the repository-level `src` directory so we don't have to copy files
      '@': path.resolve(__dirname, '../src'),
      'figma:asset/c9988c1318b786a4791b6733e4d83e063008c6a8.png': path.resolve(__dirname, '../src/assets/c9988c1318b786a4791b6733e4d83e063008c6a8.png'),
      '@radix-ui/react-select': '@radix-ui/react-select',
      '@supabase/supabase-js': '@supabase/supabase-js'
    },
  },
  build: {
    target: 'esnext',
    outDir: 'build',
  },
  server: {
    port: 3000,
    open: true,
  },
});
