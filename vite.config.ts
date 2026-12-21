import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const MARKDOWN_VENDOR =
  /(?:react-markdown|remark-|rehype-|highlight\.js|lowlight|refractor|hast-|mdast-|micromark|unist-|vfile|unified|property-information|comma-separated-tokens|space-separated-tokens|zwitch|bail|trough|devlop|ccount|longest-streak|markdown-table|decode-named-character-reference|character-entities|stringify-entities|parse-entities|escape-string-regexp|is-plain-obj)/;

function isMarkdownModule(id: string): boolean {
  return MARKDOWN_VENDOR.test(id) || id.includes('/src/components/MarkdownView');
}

function isAdminModule(id: string): boolean {
  return /[\\/]src[\\/]admin[\\/]/.test(id);
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter((dep) => !dep.includes('admin') && !dep.includes('markdown')),
    },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'markdown',
              test: isMarkdownModule,
              priority: 30,
              includeDependenciesRecursively: false,
            },
            {
              name: 'admin',
              test: isAdminModule,
              priority: 20,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
});
