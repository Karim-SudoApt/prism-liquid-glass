import { metro, patcher } from '@unbound-app/api';
import { cloneElement, isValidElement, type ReactElement } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

/**
 * First visual pass: apply a restrained glass surface to Discord's floating
 * chat-input container. The target is resolved by source path, never a
 * volatile Metro module number. If Discord moved it, the plugin leaves the
 * composer untouched and reports the missing target.
 */
const GLASS_SURFACE: ViewStyle = {
  backgroundColor: 'rgba(20, 27, 43, 0.78)',
  borderColor: 'rgba(190, 210, 255, 0.22)',
  borderWidth: 1,
  borderRadius: 24,
  shadowColor: '#9BBEFF',
  shadowOpacity: 0.12,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 5 },
  elevation: 8,
};

let composerPatchReady = false;

function patchComposerGlass(): void {
  const module = metro.findByFilePath(
    'modules/chat_input/native/FloatingChatInputContainer.tsx',
  );

  if (!module) {
    logger.warn('Composer glass skipped: FloatingChatInputContainer was not found.');
    return;
  }

  patcher.react.after(module, 'default', ({ result }) => {
    if (!isValidElement(result)) return;

    const element = result as ReactElement<{ style?: StyleProp<ViewStyle> }>;
    return cloneElement(element, {
      style: [element.props.style, GLASS_SURFACE],
    });
  });

  composerPatchReady = true;
  logger.log('Composer glass patch registered.');
}

export function start(): void {
  patchComposerGlass();
}

export function selfTest(): { ok: boolean; detail: string } {
  return {
    ok: composerPatchReady,
    detail: composerPatchReady
      ? 'Prism registered its glass surface patch for Discord’s floating chat composer.'
      : 'The chat composer target was not found; no visual changes were made.',
  };
}

export function stop(): void {
  patcher.unpatchAll();
  composerPatchReady = false;
}
