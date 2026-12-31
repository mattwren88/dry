import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['assets/**', 'dist/**', 'android/**'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: { 'no-var': 'error', 'prefer-const': 'error' },
  },
  {
    files: ['tests/**', 'scripts/**', '*.config.{js,cjs}'],
    languageOptions: { globals: globals.node },
  },
];
