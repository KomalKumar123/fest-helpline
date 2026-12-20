import path from 'node:path';
import HtmlWebpackPlugin from 'html-webpack-plugin';

export default {
  entry: './src/main.jsx',
  output: {
    path: path.resolve(import.meta.dirname, 'dist'),
    filename: '[name].[contenthash].js',
    publicPath: '/',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', ['@babel/preset-react', { runtime: 'automatic' }]],
          },
        },
      },
      { test: /\.css$/, use: ['style-loader', 'css-loader'] },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ template: './index.html' })],
  performance: { maxAssetSize: 400_000, maxEntrypointSize: 400_000 },
  devServer: {
    host: '127.0.0.1',
    port: 5173,
    historyApiFallback: true, // lets React Router handle a refresh on any page
    // Requests to /api go to Express, so the browser sees a single origin.
    proxy: [{ context: ['/api'], target: 'http://127.0.0.1:5000' }],
  },
};
