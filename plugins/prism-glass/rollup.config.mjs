import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unbound } from '@unbound-app/cli/rollup';

const pluginRoot = dirname(fileURLToPath(import.meta.url));
const entry = resolve(pluginRoot, 'src/index.tsx');

if (!existsSync(entry)) {
  throw new Error(`Prism build entry is missing: ${entry}`);
}

const config = unbound(import.meta.url, { bytecode: false });
// Be explicit: a missing or mis-resolved source entry must never produce an empty plugin.
config.input = entry;
config.plugins.unshift({
  name: 'prism-source-entry-assertion',
  renderChunk(code) {
    if (!code.includes('PRISM 0.5.1')) {
      this.error('Prism source entry did not reach the pre-IIFE Rollup chunk.');
    }
    console.log('PRISM PRE-IIFE CHUNK START:\n' + code.slice(0, 1500) + '\nPRISM PRE-IIFE CHUNK END:\n' + code.slice(-1200));
    return null;
  },
});

export default config;
