import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['**/node_modules', '**/dist', '**/.svelte-kit', '**/.tmp', '**/build', 'research'] },
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // TypeScript already reports undefined names, and it knows the DOM types that this rule does not.
      'no-undef': 'off',
      // The Maps here are caches or built fresh inside a derived. State goes through $state.raw.
      'svelte/prefer-svelte-reactivity': 'off',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.object.name='Math'][callee.property.name=/^(min|max)$/] > SpreadElement",
          message: 'Spreading large arrays into Math.min/max overflows the call stack. Use a loop.',
        },
      ],
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  {
    // Ported from Recharts nearly verbatim. Its style is kept, so that upstream changes can be compared line by line.
    files: ['packages/svelcharts/src/lib/core/**/*.ts', 'packages/svelcharts/tests/recharts/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-useless-assignment': 'off',
    },
  },
  {
    files: ['packages/svelcharts/tests/recharts/**/*.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // The website lives at the root of its domain, so its links need no base path.
    files: ['apps/docs/**/*.svelte'],
    rules: { 'svelte/no-navigation-without-resolve': 'off' },
  },
  {
    // Pure maths: must stay framework-free so that the tests ported from Recharts keep running in plain Node.
    files: ['packages/svelcharts/src/lib/core/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['svelte', 'svelte/*', '*.svelte', '*.svelte.js'] }] }],
      'no-restricted-globals': [
        'error',
        ...['$state', '$derived', '$effect', '$props'].map((name) => ({ name, message: 'core/ must not use runes.' })),
      ],
    },
  },
);
