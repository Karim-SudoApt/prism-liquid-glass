import { metro, patcher, toasts } from '@unbound-app/api';
import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View, type TextStyle, type ViewStyle } from 'react-native';

type ContainerProps = { children?: ReactNode };

const GLASS_SHELL: ViewStyle = {
  // Only paint the existing Discord row. Do not add margins or padding:
  // those would inset the original controls and make a second-looking composer.
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.12)',
  backgroundColor: 'rgba(17, 18, 20, 0.96)',
  shadowColor: '#000000',
  shadowOpacity: 0.16,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
};


let patchRegistered = false;
let renderCount = 0;
let styledCount = 0;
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

function patchGlassShell(node: ReactNode): { node: ReactNode; foundInput: boolean; styled: boolean } {
  if (node == null || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') {
    return { node, foundInput: false, styled: false };
  }

  if (Array.isArray(node)) {
    let foundInput = false;
    let styled = false;
    const children = node.map((child) => {
      const result = patchGlassShell(child);
      foundInput ||= result.foundInput;
      styled ||= result.styled;
      return result.node;
    });
    return { node: children, foundInput, styled };
  }

  if (!isValidElement(node)) return { node, foundInput: false, styled: false };

  const element = node as ReactElement<Record<string, unknown>>;
  if (typeName(element.type) === 'ChatInputNativeComponent') {
    return { node: element, foundInput: true, styled: false };
  }

  const childResult = patchGlassShell(element.props.children as ReactNode);
  const isView = typeName(element.type) === 'View';
  const directChildCount = Array.isArray(element.props.children)
    ? element.props.children.length
    : element.props.children == null ? 0 : 1;

  // The nearest View with a multi-control row around the native input is the
  // composer shell. Do not style every ancestor or replace Discord's layout.
  if (isView && childResult.foundInput && !childResult.styled && directChildCount >= 3) {
    // Preserve the exact existing child tree and its layout. Only merge visual
    // surface properties into this already-existing Discord View.
    const styled = cloneElement(element, {
      style: [element.props.style, GLASS_SHELL],
      children: childResult.node,
    });
    return { node: styled, foundInput: true, styled: true };
  }

  const cloned = childResult.node === element.props.children
    ? element
    : cloneElement(element, { children: childResult.node });
  return { node: cloned, foundInput: childResult.foundInput, styled: childResult.styled };
}

export function start(): void {
  patchRegistered = false;
  renderCount = 0;
  styledCount = 0;
  treeSnapshot = [];

  const container = metro.findByFilePath(
    'modules/chat_input/native/FloatingChatInputContainer.tsx',
  );

  if (!container) {
    logger.warn('Prism: FloatingChatInputContainer was not found in this Discord build.');
    return;
  }

  try {
    patcher.react.after(container, 'default', ({ result }) => {
      if (!isValidElement<ContainerProps>(result)) return;

      renderCount += 1;
      if (renderCount === 1) {
        treeSnapshot = inspectTree(result);
        logger.log('Prism composer tree:\n' + treeSnapshot.join('\n'));
      }

      const patched = patchGlassShell(result);
      styledCount = patched.styled ? 1 : 0;
      if (!patched.foundInput) {
        logger.warn('Prism: native composer input was not found in the returned tree.');
        return;
      }
      if (!patched.styled) {
        logger.warn('Prism: composer input found, but no safe multi-control shell matched.');
        return;
      }
      return patched.node;
    });

    patchRegistered = true;
    logger.log('Prism: liquid-glass composer patch registered.');
  } catch (error) {
    logger.error('Prism: composer patch registration failed.', error);
  }
}

export function selfTest() {
  return {
    ok: patchRegistered && renderCount > 0 && styledCount > 0,
    patchRegistered,
    renderCount,
    styledCount,
    treeSnapshot,
    detail: !patchRegistered
      ? 'The composer patch could not be registered.'
      : renderCount === 0
        ? 'The patch is registered but Discord has not rendered the composer yet.'
        : styledCount > 0
          ? 'The composer shell has received Prism glass styling.'
          : 'The composer rendered, but no safe shell was matched.',
  };
}

export function stop(): void {
  patcher.unpatchAll();
  patchRegistered = false;
  renderCount = 0;
  styledCount = 0;
  treeSnapshot = [];
  logger.log('Prism: liquid-glass composer patch stopped.');
}

const PANEL: ViewStyle = {
  flex: 1,
  padding: 16,
  gap: 12,
  backgroundColor: '#101116',
};

const PANEL_CARD: ViewStyle = {
  padding: 14,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.14)',
  backgroundColor: 'rgba(255,255,255,0.06)',
  gap: 7,
};

const PANEL_TITLE: TextStyle = {
  color: '#FFFFFF',
  fontSize: 17,
  fontWeight: '800',
};

const PANEL_TEXT: TextStyle = {
  color: '#D8D9E0',
  fontSize: 13,
  lineHeight: 19,
};

const TREE_TEXT: TextStyle = {
  color: '#BFC4D2',
  fontSize: 11,
  lineHeight: 16,
  fontFamily: 'monospace',
};

export function SettingsPanel() {
  const [, refresh] = useState(0);
  const [copied, setCopied] = useState(false);
  const hasTree = treeSnapshot.length > 0;

  const copyDiagnostics = async () => {
    const report = [
      'Prism diagnostics · 0.6.1',
      `Patch registered: ${patchRegistered ? 'Yes' : 'No'}`,
      `Composer renders observed: ${renderCount}`,
      `Glass shell styled: ${styledCount > 0 ? 'Yes' : 'No'}`,
      'Composer component tree:',
      ...(treeSnapshot.length ? treeSnapshot : ['<not captured>']),
    ].join('\n');

    try {
      const clipboard = metro.common.Clipboard as Record<string, unknown>;
      const write = (clipboard.setString || clipboard.copy || clipboard.setStringAsync) as
        ((value: string) => unknown) | undefined;
      if (typeof write !== 'function') throw new Error('Discord clipboard write method was not found.');
      await Promise.resolve(write.call(clipboard, report));
      setCopied(true);
      toasts.show({ title: 'Diagnostics copied', content: 'Paste the report into your ChatGPT chat.' });
    } catch (error) {
      setCopied(false);
      toasts.error('Could not copy diagnostics', undefined, error);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#101116' }} contentContainerStyle={PANEL}>
      <View style={PANEL_CARD}>
        <Text style={PANEL_TITLE}>Prism Liquid Glass</Text>
        <Text style={PANEL_TEXT}>Version 0.6.1 · Dark composer surface refinement</Text>
        <Text style={PANEL_TEXT}>Patch registered: {patchRegistered ? 'Yes' : 'No'}</Text>
        <Text style={PANEL_TEXT}>Composer renders observed: {renderCount}</Text>
        <Text style={PANEL_TEXT}>Glass shell styled: {styledCount > 0 ? 'Yes' : 'No'}</Text>
        <Pressable
          onPress={() => refresh((value) => value + 1)}
          style={{ alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: '#D9C7FF' }}
        >
          <Text style={{ color: '#211632', fontSize: 13, fontWeight: '800' }}>Refresh diagnostics</Text>
        </Pressable>
      </View>
      <View style={PANEL_CARD}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Text style={PANEL_TITLE}>Composer component tree</Text>
          <Pressable
            onPress={copyDiagnostics}
            style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999, backgroundColor: '#D9C7FF' }}
          >
            <Text style={{ color: '#211632', fontSize: 12, fontWeight: '800' }}>{copied ? 'Copied!' : 'Copy'}</Text>
          </Pressable>
        </View>
        {hasTree ? (
          <Text selectable style={TREE_TEXT}>{treeSnapshot.join('\n')}</Text>
        ) : (
          <Text style={PANEL_TEXT}>Waiting for Discord to render FloatingChatInputContainer.</Text>
        )}
      </View>
      <Text style={{ color: '#858A98', fontSize: 11, lineHeight: 16 }}>
        Prism styles only the verified composer shell and preserves Discord's existing child controls. This pass uses a near-black surface and restrained edge definition. It does not claim native backdrop blur.
      </Text>
    </ScrollView>
  );
}
