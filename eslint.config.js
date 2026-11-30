// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const boundaries = require('eslint-plugin-boundaries');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo-export-check/*'],
  },
  {
    plugins: {
      boundaries,
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app/**' },
        { type: 'navigation', pattern: 'src/navigation/**' },
        { type: 'shared', pattern: 'src/shared/**' },
        {
          type: 'feature',
          pattern: 'src/features/*/**',
          capture: ['feature'],
        },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: [
                  { element: { type: 'app' } },
                  { element: { type: 'navigation' } },
                  { element: { type: 'shared' } },
                  { element: { type: 'feature' } },
                ],
              },
            },
            {
              from: { element: { type: 'navigation' } },
              allow: {
                to: [
                  { element: { type: 'navigation' } },
                  { element: { type: 'shared' } },
                  { element: { type: 'feature' } },
                ],
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: [
                  { element: { type: 'shared' } },
                  { element: { type: 'navigation' } },
                  {
                    element: {
                      type: 'feature',
                      captured: {
                        feature: '{{ from.element.captured.feature }}',
                      },
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/**'],
              message:
                'Import a feature through its barrel (@/features/<name>), never a deep path.',
            },
          ],
        },
      ],
    },
  },
]);
