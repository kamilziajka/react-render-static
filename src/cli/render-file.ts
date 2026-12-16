import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { createElement, isValidElement, type ComponentType, type ReactNode } from 'react';
import { render, type RenderOptions } from '../render.js';

import { loadModule } from './load-module.js';

export type RenderFileOptions = RenderOptions & {
    exportName?: string;
    props?: Record<string, unknown>;
    cwd?: string;
    onWarning?: (message: string) => void;
};

export class RenderFileError extends Error {
    override name = 'RenderFileError';
}

const isComponent = (value: unknown): value is ComponentType<Record<string, unknown>> =>
    typeof value === 'function' ||
    (typeof value === 'object' && value !== null && '$$typeof' in value);

export const renderFile = async (filePath: string, options: RenderFileOptions = {}): Promise<string> => {
    const { exportName = 'default', props = {}, cwd = process.cwd(), onWarning, ...renderOptions } = options;
    const absoluteFilePath = resolve(cwd, filePath);

    if (!existsSync(absoluteFilePath)) {
        throw new RenderFileError(`File ${absoluteFilePath} does not exist.`);
    }

    const { exports, reactMismatch } = await loadModule(absoluteFilePath);

    if (reactMismatch !== null) {
        onWarning?.(
            `The file resolves react to ${reactMismatch.actual} but the renderer uses ${reactMismatch.expected}. ` +
            'Components that use hooks or context fail with two copies of react. ' +
            'Install react-render-static in the same project as the file.'
        );
    }

    if (!(exportName in exports)) {
        const available = Object.keys(exports).join(', ') || 'none';

        throw new RenderFileError(`File ${absoluteFilePath} has no export named "${exportName}". Available exports: ${available}.`);
    }

    const exported = exports[exportName];
    let node: ReactNode;

    if (isValidElement(exported)) {
        node = exported;
    }
    else if (isComponent(exported)) {
        node = createElement(exported, props);
    }
    else {
        throw new RenderFileError(
            `Export "${exportName}" of ${absoluteFilePath} is not a React component or element.`
        );
    }

    return render(node, renderOptions);
};
