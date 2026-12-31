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
}var MARKER_VIEW = {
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
    justifyContent: 'center'
};
var MARKER_TEXT = {
    color: '#160013',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.35
};
var patchRegistered = false;
var renderCount = 0;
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
function DiagnosticMarker() {
    return /*#__PURE__*/ React.createElement(ReactNative.View, {
        pointerEvents: "none",
        style: MARKER_VIEW
    }, /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: MARKER_TEXT
    }, "PRISM 0.5.4"));
}
function start() {
    patchRegistered = false;
    renderCount = 0;
    treeSnapshot = [];
    var container = unbound.metro.findByFilePath('modules/chat_input/native/FloatingChatInputContainer.tsx');
    if (!container) {
        logger.warn('Prism: FloatingChatInputContainer was not found in Discord 359.24.');
        return;
    }
    try {
        unbound.patcher.react.after(container, 'default', (param)=>{
            var result = param.result;
            if (!/*#__PURE__*/ React.isValidElement(result)) return;
            renderCount += 1;
            if (renderCount === 1) {
                treeSnapshot = inspectTree(result);
                logger.log('Prism composer tree (first render):\n' + treeSnapshot.join('\n'));
            }
            var element = result;
            return /*#__PURE__*/ React.cloneElement(element, {}, /*#__PURE__*/ React.createElement(React.Fragment, null, element.props.children, /*#__PURE__*/ React.createElement(DiagnosticMarker, null)));
        });
        patchRegistered = true;
        logger.log('Prism: composer patch registered; waiting for its first render.');
    } catch (error) {
        logger.error('Prism: composer patch registration failed.', error);
    }
}
function selfTest() {
    return {
        ok: patchRegistered && renderCount > 0,
        patchRegistered,
        renderCount,
        treeSnapshot,
        detail: !patchRegistered ? 'The composer module or patch could not be registered. Check the Prism logs.' : renderCount === 0 ? 'The patch is registered but Discord has not rendered the composer yet.' : `Discord rendered the composer ${renderCount} time(s). A PRISM 0.5.2 marker is appended as a child; inspect the treeSnapshot and device display.`
    };
}
function stop() {
    unbound.patcher.unpatchAll();
    patchRegistered = false;
    renderCount = 0;
    treeSnapshot = [];
    logger.log('Prism: component-tree diagnostic stopped and its patches were removed.');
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
            'Prism diagnostics · 0.5.4',
            `Patch registered: ${patchRegistered ? 'Yes' : 'No'}`,
            `Composer renders observed: ${renderCount}`,
            'Composer component tree:',
            ...treeSnapshot.length ? treeSnapshot : [
                '<not captured>'
            ]
        ].join('\\n');
        try {
            var clipboard = unbound.metro.common.Clipboard;
            var write = clipboard.setString || clipboard.copy || clipboard.setStringAsync;
            if (typeof write !== 'function') {
                throw new Error('Discord clipboard write method was not found.');
            }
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
    }, "Prism diagnostics"), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Version 0.5.4 \xb7 Discord composer inspection"), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Patch registered: ", patchRegistered ? 'Yes' : 'No'), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, "Composer renders observed: ", renderCount), /*#__PURE__*/ React.createElement(ReactNative.Text, {
        style: PANEL_TEXT
    }, hasTree ? 'Component tree captured successfully.' : 'No component tree captured yet. Open a channel with the message composer, then tap Refresh.'), /*#__PURE__*/ React.createElement(ReactNative.Pressable, {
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
    }, "This screen is diagnostic only. It does not change Discord's appearance. The tree helps Prism target the real composer controls safely."));
}
return {
  SettingsPanel: SettingsPanel,
  selfTest: selfTest,
  start: start,
  stop: stop
};
})();return this.__plugin;}})