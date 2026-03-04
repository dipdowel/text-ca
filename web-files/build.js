#!/usr/bin/env node

import * as esbuild from 'esbuild';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pkgDir = path.join(__dirname, '../pkg');
const nodeModulesDir = path.join(__dirname, 'node_modules');

const isWatch = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: [
    path.join(pkgDir, 'app.js')
  ],
  bundle: true,
  format: 'esm',
  outdir: pkgDir,
  allowOverwrite: true,
  external: ['./wasm-bindings.js', './wasm-bindings_bg.wasm'],
  nodePaths: [nodeModulesDir],
  resolveExtensions: ['.js', '.json'],
  loader: { '.js': 'js' },
  platform: 'browser',
  treeShaking: true,
};

if (isWatch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('👀 Watching for changes...');
} else {
  await esbuild.build(buildOptions);
  console.log('✅ Build complete!');
}

