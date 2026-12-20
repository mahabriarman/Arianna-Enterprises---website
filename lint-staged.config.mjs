export default {
  'client/**/*.{js,jsx}': [
    'prettier --write',
    'node scripts/lint-client-staged.mjs',
  ],
  'server/**/*.{js,mjs,cjs}': ['prettier --write', 'eslint'],
  '**/*.{css,scss,html,json,md,yml,yaml}': 'prettier --write --ignore-unknown',
}
