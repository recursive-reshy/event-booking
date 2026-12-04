import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import tseslint from 'typescript-eslint'
import { styleRules } from '../../eslint.style.js'

export default tseslint.config(
  { ignores: [ 'dist/', 'coverage/', 'src/generated/' ] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: [ 'vitest*.config.ts', '*.js' ],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: [ '**/*.js' ],
    extends: [ tseslint.configs.disableTypeChecked ],
  },
  {
    files: [ 'src/**/*.ts' ],
    rules: { 'no-console': 'error' },
  },
  {
    plugins: { '@stylistic': stylistic },
    rules: styleRules,
  },
)
