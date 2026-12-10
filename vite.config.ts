import { voidReact } from '@void/react/plugin';
import { defineConfig } from 'vite-plus';
import { voidPlugin } from 'void';

export default defineConfig({
  plugins: [voidPlugin(), voidReact()],
  server: {
    host: '127.0.0.1',
    port: 5175,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
  lint: {
    options: {
      typeAware: true,
    },
  },
  fmt: {
    singleQuote: true,
    semi: true,
    printWidth: 100,
    ignorePatterns: [
      'docs/main.md',
      'docs/memo.md',
      '.void',
      '.void-wrangler.jsonc',
      'void.lock.json',
      'db/migrations',
    ],
  },
});
