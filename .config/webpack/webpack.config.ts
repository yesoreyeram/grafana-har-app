// @ts-nocheck
import type { Configuration } from 'webpack';
import CopyWebpackPlugin from 'copy-webpack-plugin';
import ReplaceInFileWebpackPlugin from 'replace-in-file-webpack-plugin';
import path from 'path';
import { createRequire } from 'module';

const _require = createRequire(import.meta.url);
const SOURCE_DIR = path.resolve(process.cwd(), 'src');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

function getPackageJson() {
  return _require(path.resolve(process.cwd(), 'package.json'));
}

const config = async (env) => {
  const packageJson = getPackageJson();

  return {
    context: SOURCE_DIR,
    devtool: env.production ? 'source-map' : 'eval-source-map',
    entry: {
      module: path.resolve(SOURCE_DIR, 'module.ts'),
    },
    externals: [
      'lodash',
      'jquery',
      'moment',
      'slate',
      'emotion',
      '@emotion/react',
      '@emotion/css',
      'prismjs',
      'slate-plain-serializer',
      '@grafana/slate-react',
      'react',
      'react-dom',
      'react-redux',
      'redux',
      'rxjs',
      'react-router',
      'react-router-dom',
      'd3',
      'angular',
      '@grafana/ui',
      '@grafana/runtime',
      '@grafana/data',
      function ({request}, callback) {
        const prefix = 'grafana/';
        if (request.indexOf(prefix) === 0) {
          return callback(null, request.slice(prefix.length));
        }
        callback();
      },
    ],
    mode: env.production ? 'production' : 'development',
    module: {
      rules: [
        {
          exclude: /(node_modules)/,
          test: /\.[tj]sx?$/,
          use: {
            loader: 'swc-loader',
            options: {
              jsc: {
                baseUrl: process.cwd(),
                target: 'es2018',
                loose: false,
                parser: {
                  syntax: 'typescript',
                  tsx: true,
                  decorators: false,
                  dynamicImport: true,
                },
              },
            },
          },
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /\.svg$/,
          type: 'asset/source',
        },
        {
          test: /\.(png|jpe?g|gif|woff2?)$/,
          type: 'asset/inline',
        },
      ],
    },
    output: {
      clean: {
        keep: new RegExp(`(.*\\.json|_metadata\\/.*)`),
      },
      filename: '[name].js',
      library: {
        type: 'amd',
      },
      path: DIST_DIR,
      publicPath: '/',
      uniqueName: packageJson.name,
    },
    plugins: [
      new CopyWebpackPlugin({
        patterns: [
          { from: '**/plugin.json', to: '.', noErrorOnMissing: true },
          { from: '**/*.{svg,png,html}', to: '.', noErrorOnMissing: true },
          { from: '../README.md', to: '.', noErrorOnMissing: true },
          { from: '../LICENSE', to: '.', noErrorOnMissing: true },
          { from: '../CHANGELOG.md', to: '.', noErrorOnMissing: true },
        ],
      }),
      new ReplaceInFileWebpackPlugin([
        {
          dir: DIST_DIR,
          files: ['plugin.json'],
          rules: [
            {
              search: '%VERSION%',
              replace: packageJson.version,
            },
            {
              search: '%TODAY%',
              replace: new Date().toISOString().substring(0, 10),
            },
          ],
        },
      ]),
    ],
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      unsafeCache: true,
    },
  };
};

export default config;
