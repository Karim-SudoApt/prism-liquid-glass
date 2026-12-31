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

const iifeIndex = config.plugins.findIndex((plugin) => plugin.name === 'rollup-plugin-iife');
if (iifeIndex < 0) {
  throw new Error('Unbound IIFE output transform was not found.');
}

// Unbound's minifier treats the generated IIFE export variable as unused and
// removes the entire plugin body before the Hermes expression wrapper consumes it.
// Hermes performs its own optimization, so preserve the complete IIFE here.
const minifyIndex = config.plugins.findIndex((plugin) => plugin.name?.includes('minify'));
if (minifyIndex < 0) {
  throw new Error('Unbound minifier plugin was not found.');
}
console.log('Prism: removing output minifier to preserve the IIFE export value: ' + config.plugins[minifyIndex].name);
config.plugins.splice(minifyIndex, 1);

config.plugins.splice(iifeIndex + 1, 0, {
  name: 'prism-iife-output-assertion',
  api: { unboundOutputOnly: true },
  renderChunk(code) {
    if (!code.includes('Prism Liquid Glass')) {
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
      console.log('PRISM FINAL HERMES SOURCE marker=' + chunk.code.includes('Prism Liquid Glass'));
      if (!chunk.code.includes('Prism Liquid Glass')) {
        this.error('Prism implementation disappeared before Hermes bytecode compilation.');
      }
    }
  },
});

export default config;
