import { metro, patcher } from '@unbound-app/api';

/**
 * Prism's first runtime milestone is deliberately diagnostic-only.
 *
 * We do not patch Discord components until their exports and render shapes
 * have been confirmed against the target Android build. Guessing component
 * names here could break Discord's startup or navigation.
 */
let discordRuntimeAvailable = false;

export function start(): void {
  const currentUserModule = metro.findByProps('getCurrentUser');
  discordRuntimeAvailable = Boolean(currentUserModule);

  if (discordRuntimeAvailable) {
    logger.log('Runtime check passed: Discord Metro modules are reachable.');
    logger.log('No UI patches are active yet; waiting for verified component targets.');
  } else {
    logger.warn('Runtime check could not find getCurrentUser. UI patches remain disabled.');
  }
}

export function selfTest(): { ok: boolean; detail: string } {
  return {
    ok: discordRuntimeAvailable,
    detail: discordRuntimeAvailable
      ? 'Discord Metro is reachable. Prism diagnostics are active; visual component patches are not enabled yet.'
      : 'Discord Metro lookup did not find getCurrentUser. Check compatibility with this Discord build.',
  };
}

export function stop(): void {
  patcher.unpatchAll();
  discordRuntimeAvailable = false;
}
