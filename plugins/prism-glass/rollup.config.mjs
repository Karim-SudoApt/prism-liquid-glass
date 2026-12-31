import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unbound } from '@unbound-app/cli/rollup';

const pluginRoot = dirname(fileURLToPath(import.meta.url));
const entry = resolve(pluginRoot, 'src/index.tsx');

if (!existsSync(entry)) {
  throw new Error('Prism build entry is missing: ' + entry);
}

const config = unbound(import.meta.url);
config.input = entry;
config.preserveEntrySignatures = 'strict';

config.plugins.unshift({
  name: 'prism-lifecycle-exports',
  renderChunk(code) {
    const required = ['start', 'stop', 'selfTest'];
    for (const name of required) {
      if (!new RegExp('function\\s+' + name + '\\b').test(code)) {
        this.error('Prism entry is missing lifecycle function ' + name + '.');
      }
    }
    if (/\\bexport\\s*\\{/.test(code)) return null;
    return { code: code + '\\nexport { start, stop, selfTest };', map: null };
  },
});

const iifeIndex = config.plugins.findIndex((plugin) => plugin.name === 'rollup-plugin-iife');
if (iifeIndex < 0) {
  throw new Error('Unbound IIFE output transform was not found.');
}

config.plugins.splice(iifeIndex + 1, 0, {
  name: 'prism-iife-output-assertion',
  api: { unboundOutputOnly: true },
  renderChunk(code) {
    if (!code.includes('PRISM 0.5.2')) {
      this.error('Unbound IIFE conversion discarded Prism implementation code.');
    }
    console.log('Prism implementation survived Unbound IIFE conversion; chunk bytes=' + code.length);
    return null;
  },
});

const entrypointIndex = config.plugins.findIndex((plugin) => plugin.name === 'hermes-expression-entrypoint');
if (entrypointIndex < 0) {
  throw new Error('Unbound Hermes expression entrypoint transform was not found.');
}

config.plugins.splice(entrypointIndex + 1, 0, {
  name: 'prism-hermes-source-assertion',
  api: { unboundOutputOnly: true },
  generateBundle(_options, bundle) {
    for (const chunk of Object.values(bundle)) {
      if (chunk.type !== 'chunk') continue;
      console.log('PRISM FINAL HERMES SOURCE bytes=' + chunk.code.length);
      console.log('PRISM FINAL HERMES SOURCE marker=' + chunk.code.includes('PRISM 0.5.2'));
      console.log('PRISM FINAL HERMES SOURCE preview=' + chunk.code.slice(0, 1800));
      if (!chunk.code.includes('PRISM 0.5.2')) {
        this.error('Prism implementation disappeared before Hermes bytecode compilation.');
      }
    }
  },
});

export default config;
