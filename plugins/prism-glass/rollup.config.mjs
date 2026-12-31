import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unbound } from '@unbound-app/cli/rollup';

const pluginRoot = dirname(fileURLToPath(import.meta.url));
const entry = resolve(pluginRoot, 'src/index.tsx');

if (!existsSync(entry)) {
  throw new Error(\`Prism build entry is missing: \${entry}\`);
}

const config = unbound(import.meta.url, { bytecode: false });
config.input = entry;
config.preserveEntrySignatures = 'strict';

// The Unbound IIFE transform expects named lifecycle exports. Restore them
// after Rollup renders the entry and before Unbound's IIFE output transform.
config.plugins.unshift({
  name: 'prism-lifecycle-exports',
  renderChunk(code) {
    const required = ['start', 'stop', 'selfTest'];
    for (const name of required) {
      if (!new RegExp('function\\\\s+' + name + '\\\\b').test(code)) {
        this.error('Prism entry is missing lifecycle function ' + name + '.');
      }
    }
    if (/\\bexport\\s*\\{/.test(code)) return null;
    return { code: code + '\\nexport { start, stop, selfTest };', map: null };
  },
});

export default config;
