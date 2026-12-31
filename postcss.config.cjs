const isProd = process.env.NODE_ENV === 'production';

module.exports = {
  plugins: [
    require('postcss-preset-env')({ stage: 2 }),
    isProd && require('cssnano')(),
  ].filter(Boolean),
};
