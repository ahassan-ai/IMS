import tseslint from 'typescript-eslint';

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        project: 'tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/interface-name-prefix': 'off',
    },
  },
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'test-errors.ts',
      'test_delete.mjs',
      'libs/**/*.d.ts',
      'libs/**/*.js',
      'libs/**/*.js.map',
      'eslint.config.mjs',
      'jest.config.js',
      'scripts/**',
    ],
  },
);
