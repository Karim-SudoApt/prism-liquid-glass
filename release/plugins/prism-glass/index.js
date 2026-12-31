({__plugin:null,__load(){if(this.__plugin)return this.__plugin;this.__plugin=(function () {
'use strict';
var MARKER_VIEW = {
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
    }, "PRISM 0.5.2"));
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
return {
  selfTest: selfTest,
  start: start,
  stop: stop
};
})();return this.__plugin;}})