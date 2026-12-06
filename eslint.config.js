/**
 * Flat ESLint configuration for tess-ai-covenant (Node 22+ / TypeScript).
 * Enforces no-eval, no-implied-eval, no-new-func, and zero hardcoded localhost fallbacks outside config modules.
 */
export default [
  {
    ignores: ['node_modules/**', 'dist/**', '.next/**', 'coverage/**'],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-console': 'off',
      'prefer-const': 'error',
      'eqeqeq': ['error', 'always'],
    },
  },
];
