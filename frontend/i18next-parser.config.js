module.exports = {
  locales: ['en', 'fr'],
  input: [
    'src/**/*.{js,jsx}',
  ],
  output: 'src/locales/$LOCALE/translation.json',
  defaultNamespace: 'translation',
  keySeparator: false,
  namespaceSeparator: false,
  createOldCatalogs: false,
  sort: true,
  verbose: true
};