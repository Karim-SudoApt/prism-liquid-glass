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
config.input = entry;
// The IIFE conversion must receive the plugin's named lifecycle exports.
// Without strict preservation it can wrap an empty function and silently
// discard start/stop/selfTest from the final add-on.
config.preserveEntrySignatures = 'strict';

config.plugins.unshift({
  name: 'prism-source-entry-assertion',
  renderChunk(code) {
    if (!code.includes('PRISM 0.5.1')) {
      this.error('Prism source entry did not reach the pre-IIFE Rollup chunk.');
    }
    if (!/\\bexport\\s*\\{/.test(code)) {
      this.error('Prism lifecycle exports were removed before IIFE conversion.');
    }
    return null;
  },
});

export default config;
