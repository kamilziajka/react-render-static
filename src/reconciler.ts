import { createContext } from 'react';
import createReconciler from 'react-reconciler';
import { DefaultEventPriority, NoEventPriority } from 'react-reconciler/constants.js';

import {
    appendChildNode,
    createElementNode,
    createTextNode,
    insertChildNodeBefore,
    removeChildNode,
    type ChildNode,
    type ContainerNode,
    type ElementNode,
    type Props,
    type TextNode
} from './nodes.js';

const hostContext = {};

let currentUpdatePriority: number = NoEventPriority;

export const reconciler = createReconciler<
    string,
    Props,
    ContainerNode,
    ElementNode,
    TextNode,
    never,
    never,
    never,
    never,
    ChildNode,
    typeof hostContext,
    never,
    ReturnType<typeof setTimeout>,
    -1,
    null,
    null,
    null,
    never,
    never,
    never
>({
    supportsMutation: true,
    supportsPersistence: false,
    supportsHydration: false,
    supportsMicrotasks: true,
    isPrimaryRenderer: false,
    warnsIfNotActing: false,
    rendererPackageName: 'react-render-static',
    rendererVersion: '2.0.0',
    extraDevToolsConfig: null,
    noTimeout: -1,
    NotPendingTransition: null,
    HostTransitionContext: createContext(null) as never,

    createInstance: (type, props) => createElementNode(type, props),
    createTextInstance: text => createTextNode(text),
    appendInitialChild: appendChildNode,
    appendChild: appendChildNode,
    appendChildToContainer: appendChildNode,
    insertBefore: (parent, child, beforeChild) => insertChildNodeBefore(parent, child, beforeChild),
    insertInContainerBefore: (container, child, beforeChild) => insertChildNodeBefore(container, child, beforeChild),
    removeChild: (parent, child) => removeChildNode(parent, child),
    removeChildFromContainer: (container, child) => removeChildNode(container, child),
    clearContainer: container => {
        container.children = [];
    },
    commitUpdate: (instance, _type, _prevProps, nextProps) => {
        instance.props = nextProps;
    },
    commitTextUpdate: (textInstance, _oldText, newText) => {
        textInstance.text = newText;
    },
    resetTextContent: () => {},
    commitMount: () => {},
    hideInstance: instance => {
        instance.hidden = true;
    },
    hideTextInstance: textInstance => {
        textInstance.hidden = true;
    },
    unhideInstance: instance => {
        instance.hidden = false;
    },
    unhideTextInstance: textInstance => {
        textInstance.hidden = false;
    },

    finalizeInitialChildren: () => false,
    shouldSetTextContent: () => false,
    getRootHostContext: () => hostContext,
    getChildHostContext: parentHostContext => parentHostContext,
    getPublicInstance: instance => instance,
    prepareForCommit: () => null,
    resetAfterCommit: () => {},
    preparePortalMount: () => {},
    scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout,
    scheduleMicrotask: queueMicrotask,
    getInstanceFromNode: () => null,
    beforeActiveInstanceBlur: () => {},
    afterActiveInstanceBlur: () => {},
    prepareScopeUpdate: () => {},
    getInstanceFromScope: () => null,
    detachDeletedInstance: () => {},
    bindToConsole: (methodName, args) =>
        Function.prototype.bind.call(console[methodName as 'error'], console, ...args),

    setCurrentUpdatePriority: newPriority => {
        currentUpdatePriority = newPriority;
    },
    getCurrentUpdatePriority: () => currentUpdatePriority,
    resolveUpdatePriority: () => currentUpdatePriority || DefaultEventPriority,
    resetFormInstance: () => {},
    requestPostPaintCallback: () => {},
    shouldAttemptEagerTransition: () => false,
    trackSchedulerEvent: () => {},
    resolveEventType: () => null,
    resolveEventTimeStamp: () => -1.1,
    maySuspendCommit: () => false,
    maySuspendCommitOnUpdate: () => false,
    maySuspendCommitInSyncRender: () => false,
    preloadInstance: () => true,
    startSuspendingCommit: () => null,
    suspendInstance: () => {},
    suspendOnActiveViewTransition: () => {},
    waitForCommitToBeReady: () => null,
    getSuspendedCommitReason: () => null
});
