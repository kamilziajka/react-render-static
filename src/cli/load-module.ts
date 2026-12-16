import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { compileFunction } from 'node:vm';

import { build } from 'esbuild';

const ownRequire = createRequire(import.meta.url);

const isReactSpecifier = (specifier: string): boolean =>
    specifier === 'react' || specifier.startsWith('react/');

const tryResolve = (resolve: (specifier: string) => string, specifier: string): string | null => {
    try {
        return resolve(specifier);
    }
    catch {
        return null;
    }
};

export type LoadedModule = {
    exports: Record<string, unknown>;
    reactMismatch: { expected: string; actual: string } | null;
};

export const loadModule = async (filePath: string): Promise<LoadedModule> => {
    const result = await build({
        entryPoints: [filePath],
        absWorkingDir: dirname(filePath),
        bundle: true,
        write: false,
        platform: 'node',
        format: 'cjs',
        target: 'node22',
        packages: 'external',
        jsx: 'automatic',
        loader: { '.js': 'jsx' },
        sourcemap: 'inline',
        logLevel: 'silent'
    });

    const code = result.outputFiles[0]?.text ?? '';
    const fileRequire = createRequire(filePath);
    const ownReact = ownRequire.resolve('react');
    const fileReact = tryResolve(fileRequire.resolve, 'react');

    const moduleRequire = (specifier: string): unknown => {
        if (fileReact === null && isReactSpecifier(specifier)) {
            return ownRequire(specifier);
        }

        return fileRequire(specifier);
    };

    const module = { exports: {} as Record<string, unknown> };

    const execute = compileFunction(
        code,
        ['require', 'module', 'exports', '__filename', '__dirname'],
        { filename: filePath }
    );

    execute(moduleRequire, module, module.exports, filePath, dirname(filePath));

    return {
        exports: module.exports,
        reactMismatch: fileReact !== null && fileReact !== ownReact ?
            { expected: ownReact, actual: fileReact } :
            null
    };
};
