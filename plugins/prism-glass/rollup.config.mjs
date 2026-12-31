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

// Unbound's IIFE adapter expects named lifecycle exports. Add an explicit
// entry export list when Rollup's rendered facade omits it.
config.plugins.unshift({
  name: 'prism-lifecycle-exports',
  renderChunk(code) {
    const required = ['start', 'stop', 'selfTest'];
    for (const name of required) {
      if (!new RegExp('function\\s+' + name + '\\b').test(code)) {
        this.error('Prism entry is missing lifecycle function ' + name + '.');
      }
    }
    if (/\bexport\s*\{/.test(code)) return null;
    return { code: code + '\nexport { start, stop, selfTest };', map: null };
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
    console.log('Prism implementation survived Unbound IIFE conversion.');
    return null;
  },
});

export default config;
