import { metro, patcher } from '@unbound-app/api';
import { cloneElement, isValidElement, type ReactElement } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

/**
 * Second visual pass: give the floating composer a lighter, layered glass
 * surface. This is translucent styling, not a true backdrop blur; React Native
 * View styling cannot sample and blur Discord's pixels behind the component.
 */
const GLASS_SURFACE: ViewStyle = {
  backgroundColor: 'rgba(25, 34, 56,  0.56)',
  borderColor: 'rgba(190, 210, 255, 0.22)',
  borderTopColor: 'rgba(242, 247, 255, 0.42)',
  borderBottomColor: 'rgba(112, 145, 211,  0.20)',
  borderWidth: 1,
  borderTopWidth: 1,
  borderBottomWidth: 1,
  borderRadius: 26,
  overflow: 'hidden',
  shadowColor: '#9BBEFF',
  shadowOpacity: 0.18,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 7 },
  elevation: 10,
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
      ? 'Prism registered its layered translucent composer surface.'
      : 'The chat composer target was not found; no visual changes were made.',
  };
}

export function stop(): void {
  patcher.unpatchAll();
  composerPatchReady = false;
}
