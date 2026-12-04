import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import tseslint from 'typescript-eslint'
import { styleRules } from '../../eslint.style.js'

export default tseslint.config(
  { ignores: [ 'dist/' ] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: [ '*.js' ] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: [ '**/*.js' ],
    extends: [ tseslint.configs.disableTypeChecked ],
  },
  {
    plugins: { '@stylistic': stylistic },
    rules: styleRules,
  },
)
