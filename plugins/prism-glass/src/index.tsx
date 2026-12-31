import { metro, patcher } from '@unbound-app/api';

/**
 * Initial runtime foundation. Avoids patching Discord internals until the
 * target 359.24 component exports have been inspected on-device.
 */
export function start(): void {
	const userModule = metro.findByProps('getCurrentUser');
	if (!userModule) {
		logger.log('Prism loaded. Discord module map will be inspected before UI patches are enabled.');
	} else {
		logger.log('Prism loaded. Discord runtime is reachable.');
	}
}

export function stop(): void {
	patcher.unpatchAll();
}
