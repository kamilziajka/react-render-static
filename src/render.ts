import type { ReactNode } from 'react';
import { ConcurrentRoot } from 'react-reconciler/constants.js';

import { createContainerNode } from './nodes.js';
import { reconciler } from './reconciler.js';
import { serialize } from './serialize.js';

export type RenderOptions = {
    prettify?: boolean;
    indentation?: string;
    xmlDeclaration?: boolean;
    identifierPrefix?: string;
};

const xmlDeclaration = '<?xml version="1.0" encoding="UTF-8"?>';

export const render = (node: ReactNode, options: RenderOptions = {}): string => {
    const prettify = options.prettify ?? false;
    const indentation = options.indentation ?? '  ';
    const container = createContainerNode();
    const errors: unknown[] = [];

    const root = reconciler.createContainer(
        container,
        ConcurrentRoot,
        null,
        false,
        null,
        options.identifierPrefix ?? '',
        error => {
            errors.push(error);
        },
        () => {},
        () => {},
        () => {},
        null
    );

    try {
        reconciler.updateContainerSync(node, root, null, null);
        reconciler.flushSyncWork();

        if (errors.length > 0) {
            throw errors[0];
        }

        const markup = serialize(container.children, { prettify, indentation });

        if (!options.xmlDeclaration) {
            return markup;
        }

        return [xmlDeclaration, markup].join(prettify ? '\n' : '');
    }
    finally {
        reconciler.updateContainerSync(null, root, null, null);
        reconciler.flushSyncWork();
    }
};
