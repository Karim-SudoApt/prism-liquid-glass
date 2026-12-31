({__plugin:null,__load(){if(this.__plugin)return this.__plugin;this.__plugin=(function () {
'use strict';
function _array_with_holes(arr) {
    if (Array.isArray(arr)) return arr;
}function _iterable_to_array_limit(arr, i) {
    var _i = arr == null ? null : typeof Symbol !== "undefined" && arr[Symbol.iterator] || arr["@@iterator"];

    if (_i == null) return;

    var _arr = [];
    var _n = true;
    var _d = false;
    var _s, _e;

    try {
        for (_i = _i.call(arr); !(_n = (_s = _i.next()).done); _n = true) {
            _arr.push(_s.value);
            if (i && _arr.length === i) break;
        }
    } catch (err) {
        _d = true;
        _e = err;
    } finally {
        try {
            if (!_n && _i["return"] != null) _i["return"]();
        } finally {
            if (_d) throw _e;
        }
    }

    return _arr;
}function _non_iterable_rest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}function _array_like_to_array(arr, len) {
    if (len == null || len > arr.length) len = arr.length;

    for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i];

    return arr2;
}function _unsupported_iterable_to_array(o, minLen) {
    if (!o) return;
    if (typeof o === "string") return _array_like_to_array(o, minLen);

    var n = Object.prototype.toString.call(o).slice(8, -1);

    if (n === "Object" && o.constructor) n = o.constructor.name;
    if (n === "Map" || n === "Set") return Array.from(o);
    if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _array_like_to_array(o, minLen);
}function _sliced_to_array(arr, i) {
    return _array_with_holes(arr) || _iterable_to_array_limit(arr, i) || _unsupported_iterable_to_array(arr, i) || _non_iterable_rest();
}var GLASS_SHELL = {
    marginHorizontal: 10,
    marginBottom: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: 'rgba(222, 232, 255, 0.22)',
    backgroundColor: 'rgba(25, 32, 49, 0.82)',
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: {
        width: 0,
        height: 7
    },
    elevation: 9
};
var GLASS_HIGHLIGHT = {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.34)'
};
var patchRegistered = false;
var renderCount = 0;
var styledCount = 0;
var treeSnapshot = [];
function typeName(type) {
    if (typeof type === 'string') return type;
    if (typeof type === 'function') {
        var component = type;
        return component.displayName || component.name || 'Anonymous';
    }
    if (type && typeof type === 'object') {
        var component1 = type;
        return component1.displayName || component1.render?.displayName || component1.render?.name || 'Wrapped';
    }
    return String(type);
}
function inspectTree(node) {
    var depth = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0, output = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : [];
    if (output.length >= 48 || depth > 7 || node == null || typeof node === 'boolean') return output;
    if (Array.isArray(node)) {
        for (var child of node)inspectTree(child, depth, output);
        return output;
    }
    if (!/*#__PURE__*/ React.isValidElement(node)) return output;
    var element = node;
    var keys = Object.keys(element.props).filter((key)=>key !== 'children').slice(0, 8);
    var style = element.props.style;
    var styleKind = style == null ? 'none' : Array.isArray(style) ? 'array' : typeof style;
    output.push(`${' '.repeat(depth * 2)}${typeName(element.type)} props=[${keys.join(',')}] style=${styleKind}`);
    inspectTree(element.props.children, depth + 1, output);
    return output;
}
function patchGlassShell(node) {
    if (node == null || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') {
        return {
            node,
            foundInput: false,
            styled: false
        };
    }
    if (Array.isArray(node)) {
        var foundInput = false;
        var styled = false;
        var children = node.map((child)=>{
            var result = patchGlassShell(child);
            foundInput ||= result.foundInput;
            styled ||= result.styled;
            return result.node;
        });
        return {
            node: children,
            foundInput,
            styled
        };
    }
    if (!/*#__PURE__*/ React.isValidElement(node)) return {
        node,
        foundInput: false,
        styled: false
    };
    var element = node;
    if (typeName(element.type) === 'ChatInputNativeComponent') {
        return {
            node: element,
            foundInput: true,
            styled: false
        };
    }
    var childResult = patchGlassShell(element.props.children);
    var isView = typeName(element.type) === 'View';
    var directChildCount = Array.isArray(element.props.children) ? element.props.children.length : element.props.children == null ? 0 : 1;
    // The nearest View with a multi-control row around the native input is the
    // composer shell. Do not style every ancestor or replace Discord's layout.
    if (isView && childResult.foundInput && !childResult.styled && directChildCount >= 3) {
        var styled1 = /*#__PURE__*/ React.cloneElement(element, {
            style: [
                element.props.style,
                GLASS_SHELL
            ]
        }, childResult.node, /*#__PURE__*/ React.createElement(ReactNative.View, {
            pointerEvents: "none",
            style: GLASS_HIGHLIGHT
        }));
        return {
            node: styled1,
            foundInput: true,
            styled: true
        };
    }
    var cloned = childResult.node === element.props.children ? element : /*#__PURE__*/ React.cloneElement(element, {}, childResult.node);
    return {
        node: cloned,
        foundInput: childResult.foundInput,
        styled: childResult.styled
    };
}
function start() {
    patchRegistered = false;
    renderCount = 0;
    styledCount = 0;
    treeSnapshot = [];
    var container = unbound.metro.findByFilePath('modules/chat_input/native/FloatingChatInputContainer.tsx');
    if (!container) {
        logger.warn('Prism: FloatingChatInputContainer was not found in this Discord build.');
        return;
    }
    try {
        unbound.patcher.react.after(container, 'default', (param)=>{
            var result = param.result;
            if (!/*#__PURE__*/ React.isValidElement(result)) return;
            renderCount += 1;
            if (renderCount === 1) {
                treeSnapshot = inspectTree(result);
                logger.log('Prism composer tree:\n' + treeSnapshot.join('\n'));
            }
            var patched = patchGlassShell(result);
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
function selfTest() {
    return {
        ok: patchRegistered && renderCount > 0 && styledCount > 0,
        patchRegistered,
        renderCount,
        styledCount,
        treeSnapshot,
        detail: !patchRegistered ? 'The composer patch could not be registered.' : renderCount === 0 ? 'The patch is registered but Discord has not rendered the composer yet.' : styledCount > 0 ? 'The composer shell has received Prism glass styling.' : 'The composer rendered, but no safe shell was matched.'
    };
}
function stop() {
    unbound.patcher.unpatchAll();
    patchRegistered = false;
    renderCount = 0;
    styledCount = 0;
    treeSnapshot = [];
    logger.log('Prism: liquid-glass composer patch stopped.');
}
var PANEL = {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: '#101116'
};
var PANEL_CARD = {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    gap: 7
};
var PANEL_TITLE = {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800'
};
var PANEL_TEXT = {
    color: '#D8D9E0',
    fontSize: 13,
    lineHeight: 19
};
var TREE_TEXT = {
    color: '#BFC4D2',
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'monospace'
};
function SettingsPanel() {
    var _useState = _sliced_to_array(React.useState(0), 2), refresh = _useState[1];
    var _useState1 = _sliced_to_array(React.useState(false), 2), copied = _useState1[0], setCopied = _useState1[1];
    var hasTree = treeSnapshot.length > 0;
    var copyDiagnostics = async ()=>{
        var report = [
            'Prism diagnostics · 0.6.0',
            `Patch registered: ${patchRegistered ? 'Yes' : 'No'}`,
            `Composer renders observed: ${renderCount}`,
            `Glass shell styled: ${styledCount > 0 ? 'Yes' : 'No'}`,
            'Composer component tree:',
            ...treeSnapshot.length ? treeSnapshot : [
                '<not captured>'
            ]
        ].join('\n');
        try {
            var clipboard = unbound.metro.common.Clipboard;
            var write = clipboard.setString || clipboard.copy || clipboard.setStringAsync;
            if (typeof write !== 'function') throw new Error('Discord clipboard write method was not found.');
            await Promise.resolve(write.call(clipboard, report));
            setCopied(true);
            unbound.toasts.show({
                title: 'Diagnostics copied',
                content: 'Paste the report into your ChatGPT chat.'
            });
        } catch (error) {
            setCopied(false);
            unbound.toasts.error('Could not copy diagnostics', undefined, error);
        }
    };
    return /*#__PURE__*/ React.createElement(ReactNative.ScrollView, {
        style: {
            flex: 1,
            backgroundColor: '#101116'
        },
        contentContainerStyle: PANEL
    }, /*#__PURE__*/ React.createElement(ReactNative.View, {
        style: PANEL_CARD
    }, /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TITLE
    }, "Prism Liquid Glass"), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Version 0.6.0 \xb7 First composer styling pass"), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Patch registered: ", patchRegistered ? 'Yes' : 'No'), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Composer renders observed: ", renderCount), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Glass shell styled: ", styledCount > 0 ? 'Yes' : 'No'), /*#__PURE__*/ React.createElement(ReactNative.Pressable, {
        onPress: ()=>refresh((value)=>value + 1),
        style: {
            alignSelf: 'flex-start',
            paddingHorizontal: 14,
            paddingVertical: 9,
            borderRadius: 999,
            backgroundColor: '#D9C7FF'
        }
    }, /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: {
            color: '#211632',
            fontSize: 13,
            fontWeight: '800'
        }
    }, "Refresh diagnostics"))), /*#__PURE__*/ React.createElement(ReactNative.View, {
        style: PANEL_CARD
    }, /*#__PURE__*/ React.createElement(ReactNative.View, {
        style: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10
        }
    }, /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TITLE
    }, "Composer component tree"), /*#__PURE__*/ React.createElement(ReactNative.Pressable, {
        onPress: copyDiagnostics,
        style: {
            paddingHorizontal: 13,
            paddingVertical: 9,
            borderRadius: 999,
            backgroundColor: '#D9C7FF'
        }
    }, /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: {
            color: '#211632',
            fontSize: 12,
            fontWeight: '800'
        }
    }, copied ? 'Copied!' : 'Copy'))), hasTree ? /*#__PURE__*/ React.createElement(ReactNative.Text, {
        selectable: true,
        style: TREE_TEXT
    }, treeSnapshot.join('\n')) : /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Waiting for Discord to render FloatingChatInputContainer.")), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: {
            color: '#858A98',
            fontSize: 11,
            lineHeight: 16
        }
    }, "Prism styles only the verified composer shell and preserves Discord's existing child controls. This first pass uses translucent tint, edge lighting and elevation; it does not claim native backdrop blur."));
}
return {
  SettingsPanel: SettingsPanel,
  selfTest: selfTest,
  start: start,
  stop: stop
};
})();return this.__plugin;}})