import { metro, patcher } from '@unbound-app/api';
import { cloneElement, isValidElement, type ReactElement } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

/**
 * 0.4.0 is a diagnostic build, not the final glass treatment.
 * The deliberately obvious magenta surface tells us whether this exact
 * Discord component is found, rendered, and styleable on the target build.
 */
const DIAGNOSTIC_SURFACE: ViewStyle = {
  backgroundColor: 'rgba(255, 0, 212, 0.30)',
  borderColor: '#FF35D7',
  borderWidth: 3,
  borderRadius: 24,
  shadowColor: '#FF35D7',
  shadowOpacity: 0.55,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 12,
};

let patchRegistered = false;
let renderCount = 0;
let invalidResultCount = 0;
let removePatch: (() => void) | undefined;

function registerComposerDiagnostic(): void {
  const module = metro.findByFilePath(
    'modules/chat_input/native/FloatingChatInputContainer.tsx',
  );

  if (!module) {
    logger.warn(
      'Prism diagnostic: Discord did not expose FloatingChatInputContainer. No patch was installed.',
    );
    return;
  }

  try {
    removePatch = patcher.react.after(module, 'default', ({ result }) => {
      if (!isValidElement(result)) {
        invalidResultCount += 1;
        if (invalidResultCount === 1) {
          logger.warn(
            'Prism diagnostic: target rendered a non-element result; composer styling was skipped.',
          );
        }
        return;
      }

      renderCount += 1;

      if (renderCount === 1) {
        logger.log(
          'Prism diagnostic: FloatingChatInputContainer rendered. Applying the temporary magenta test surface.',
        );
      }

      const element = result as ReactElement<{ style?: StyleProp<ViewStyle> }>;
      return cloneElement(element, {
        style: [element.props.style, DIAGNOSTIC_SURFACE],
      });
    });

    patchRegistered = true;
    logger.log(
      'Prism diagnostic: patch registered. Waiting for the composer to render; registration alone does not prove the patch works.',
    );
  } catch (error) {
    logger.error('Prism diagnostic: patch registration failed.', error);
  }
}

export function start(): void {
  renderCount = 0;
  invalidResultCount = 0;
  patchRegistered = false;
  registerComposerDiagnostic();
}

export function selfTest(): {
  ok: boolean;
  detail: string;
  patchRegistered: boolean;
  renderCount: number;
  invalidResultCount: number;
} {
  return {
    ok: renderCount > 0,
    patchRegistered,
    renderCount,
    invalidResultCount,
    detail: renderCount > 0
      ? `The target rendered ${renderCount} time(s); the diagnostic style was applied.`
      : patchRegistered
        ? 'The patch is registered, but the target has not rendered yet. Open a channel and focus the message composer.'
        : 'The patch did not register. Check the Unbound developer logs for the lookup or registration error.',
  };
}

export function stop(): void {
  removePatch?.();
  removePatch = undefined;
  patchRegistered = false;
  renderCount = 0;
  invalidResultCount = 0;
  logger.log('Prism diagnostic: its component patch was removed.');
}
