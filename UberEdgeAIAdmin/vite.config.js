import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const webFirebasePath = path.resolve(__dirname, '../Shared/src/firebase/web.js');

const transformJsxInJs = () => ({
  name: 'transform-jsx-in-js',
  enforce: 'pre',

  async transform(code, id) {
    if (!id.match(/\.js$/)) {
      return null;
    }

    return await transformWithOxc(code, id, {
      lang: 'jsx',
    });
  },
});

export default defineConfig({
  plugins: [
    react(),
    transformJsxInJs(),
  ],
  optimizeDeps: {
    exclude: [
      'react-native',
      '@react-native-firebase/app',
      '@react-native-firebase/auth',
      '@react-native-firebase/firestore',
      '@react-native-firebase/storage',
    ],
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router-dom'],
    alias: [
      {
        find: /^@react-native-firebase\/.*/,
        replacement: webFirebasePath,
      },
      {
        find: /.*\/firebase\/native(\.js)?$/,
        replacement: webFirebasePath,
      },
    ],
  },
});

/*{import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
})
}*/