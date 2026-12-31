import { metro, patcher } from '@unbound-app/api';
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Text, View, type TextStyle, type ViewStyle } from 'react-native';

type ContainerProps = { children?: ReactNode };

const MARKER_VIEW: ViewStyle = {
  position: 'absolute',
  top: 4,
  right: 8,
  zIndex: 9999,
  elevation: 24,
  minHeight: 22,
  paddingHorizontal: 9,
  borderRadius: 999,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.95)',
  backgroundColor: '#FF35D7',
  alignItems: 'center',
  justifyContent: 'center',
};

const MARKER_TEXT: TextStyle = {
  color: '#160013',
  fontSize: 10,
  fontWeight: '900',
  letterSpacing: 0.35,
};

let patchRegistered = false;
let renderCount = 0;
let treeSnapshot: string[] = [];

function typeName(type: unknown): string {
  if (typeof type === 'string') return type;
  if (typeof type === 'function') {
    const component = type as { displayName?: string; name?: string };
    return component.displayName || component.name || 'Anonymous';
  }
  if (type && typeof type === 'object') {
    const component = type as { displayName?: string; render?: { displayName?: string; name?: string } };
    return component.displayName || component.render?.displayName || component.render?.name || 'Wrapped';
  }
  return String(type);
}

function inspectTree(node: ReactNode, depth = 0, output: string[] = []): string[] {
  if (output.length >= 48 || depth > 7 || node == null || typeof node === 'boolean') return output;

  if (Array.isArray(node)) {
    for (const child of node) inspectTree(child, depth, output);
    return output;
  }

  if (!isValidElement(node)) return output;

  const element = node as ReactElement<Record<string, unknown>>;
  const keys = Object.keys(element.props).filter((key) => key !== 'children').slice(0, 8);
  const style = element.props.style;
  const styleKind = style == null ? 'none' : Array.isArray(style) ? 'array' : typeof style;
  output.push(`${' '.repeat(depth * 2)}${typeName(element.type)} props=[${keys.join(',')}] style=${styleKind}`);
  inspectTree(element.props.children as ReactNode, depth + 1, output);
  return output;
}

function DiagnosticMarker() {
  return (
    <View pointerEvents="none" style={MARKER_VIEW}>
      <Text style={MARKER_TEXT}>PRISM 0.5.1</Text>
    </View>
  );
}

export function start(): void {
  patchRegistered = false;
  renderCount = 0;
  treeSnapshot = [];

  const container = metro.findByFilePath(
    'modules/chat_input/native/FloatingChatInputContainer.tsx',
  );

  if (!container) {
    logger.warn('Prism: FloatingChatInputContainer was not found in Discord 359.24.');
    return;
  }

  try {
    patcher.react.after(container, 'default', ({ result }) => {
      if (!isValidElement<ContainerProps>(result)) return;

      renderCount += 1;

      if (renderCount === 1) {
        treeSnapshot = inspectTree(result);
        logger.log('Prism composer tree (first render):\n' + treeSnapshot.join('\n'));
      }

      const element = result as ReactElement<ContainerProps>;
      return cloneElement(
        element,
        {},
        <>
          {element.props.children}
          <DiagnosticMarker />
        </>,
      );
    });

    patchRegistered = true;
    logger.log('Prism: composer patch registered; waiting for its first render.');
  } catch (error) {
    logger.error('Prism: composer patch registration failed.', error);
  }
}

export function selfTest(): {
  ok: boolean;
  detail: string;
  patchRegistered: boolean;
  renderCount: number;
  treeSnapshot: string[];
} {
  return {
    ok: patchRegistered && renderCount > 0,
    patchRegistered,
    renderCount,
    treeSnapshot,
    detail: !patchRegistered
      ? 'The composer module or patch could not be registered. Check the Prism logs.'
      : renderCount === 0
        ? 'The patch is registered but Discord has not rendered the composer yet.'
        : `Discord rendered the composer ${renderCount} time(s). A PRISM 0.5.1 marker is appended as a child; inspect the treeSnapshot and device display.`,
  };
}

export function stop(): void {
  patcher.unpatchAll();
  patchRegistered = false;
  renderCount = 0;
  treeSnapshot = [];
  logger.log('Prism: component-tree diagnostic stopped and its patches were removed.');
}
