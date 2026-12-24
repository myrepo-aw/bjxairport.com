import path from 'path';
import { fileURLToPath } from 'url';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { PurgeCSSPlugin } from 'purgecss-webpack-plugin';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import glob from 'glob-all';
import autoprefixer from 'autoprefixer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  entry: './src/index.js',

  output: {
    path: path.resolve(__dirname, 'docs'),
    filename: 'js/bundle.[contenthash].js',
    publicPath: '/',
    clean: true,
  },

  optimization: {
    minimize: false,
  },

  stats: 'errors-only',

  devServer: {
    static: {
      directory: path.join(__dirname, 'src'),
    },
    compress: true,
    port: 3000,
    hot: true,
    open: true,
    watchFiles: ['src/**/*'],
  },

  module: {
    rules: [
      {
        test: /\.s[ac]ss$/i,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [autoprefixer],
              },
            },
          },
          {
            loader: 'sass-loader',
            options: {
              sassOptions: {
                quietDeps: true,
                silenceDeprecations: [
                  'import',
                  'global-builtin',
                  'color-functions',
                  'if-function',
                ],
              },
            },
          },
        ],
      },
      {
        test: /\.css$/i,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
        ],
      },
    ],
  },

  plugins: [
    // Página principal en inglés -> docs/index.html
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
      inject: 'body',
      minify: false,
    }),

    // Página en español -> docs/es/index.html
    new HtmlWebpackPlugin({
      template: './src/es/index.html',
      filename: 'es/index.html',
      inject: 'body',
      minify: false,
    }),

    new MiniCssExtractPlugin({
      filename: 'css/styles.[contenthash].css',
    }),

    // Copia sitemap.xml, robots.txt, meta.webp, favicons, .well-known, etc. a docs/
    new CopyWebpackPlugin({
      patterns: [
        {
          from: 'src',
          to: '.',
          noErrorOnMissing: true,
          globOptions: {
            ignore: [
              '**/index.html',
              '**/es/index.html',
              '**/index.js',
              '**/scss/**',
              '**/js/**',
            ],
          },
        },
      ],
    }),

    new PurgeCSSPlugin({
      paths: glob.sync([
        path.join(__dirname, 'src/**/*.html'),
        path.join(__dirname, 'src/**/*.js'),
      ]),

      safelist: {
        standard: [
          'show',
          'showing',
          'hide',
          'hiding',
          'fade',
          'collapsing',
          'collapsed',
          'active',
          // Badges de estado dinámicos
          'bg-success-subtle',
          'text-success',
          'border-success-subtle',
          'bg-primary-subtle',
          'text-primary',
          'border-primary-subtle',
          'bg-warning-subtle',
          'text-warning-emphasis',
          'border-warning-subtle',
        ],
        deep: [
          /^modal-backdrop/,
          /^offcanvas-backdrop/,
          /^accordion/,
        ],
        greedy: [],
      },
    }),
  ],
};