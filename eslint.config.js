import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: { 'no-var': 'error', 'prefer-const': 'error' },
  },
  {
    files: ['tests/**', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
];
