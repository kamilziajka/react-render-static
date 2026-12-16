import { mkdir, mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it, vi } from 'vitest';

import { renderFile, RenderFileError } from './index.js';

const fixtures = fileURLToPath(new URL('../../fixtures', import.meta.url));
const fixture = (name: string) => `${fixtures}/${name}`;

describe('renderFile: loading', () => {
    it('should render a JSX file that does not import React', async () => {
        expect(await renderFile(fixture('hello.jsx'))).toBe('<div>Hello World!</div>');
    });

    it('should render a JS file with JSX and a default React import', async () => {
        expect(await renderFile(fixture('classic-import.js'))).toBe('<dashboard><row/></dashboard>');
    });

    it('should render a TSX file with hooks', async () => {
        expect(await renderFile(fixture('typed.tsx')))
            .toBe('<dashboard theme="dark"><label>Untitled</label><row index="0"/></dashboard>');
    });

    it('should render a file that imports local TS, TSX and JSON files', async () => {
        expect(await renderFile(fixture('with-imports.tsx'))).toBe(
            '<dashboard><panel theme="dark"><query>index=main | where a &lt; 3 &amp;&amp; b &gt; 1</query></panel></dashboard>'
        );
    });

    it('should render a CommonJS file', async () => {
        expect(await renderFile(fixture('commonjs.cjs'))).toBe('<common format="cjs"/>');
    });

    it('should render an ES module file exporting a memo component', async () => {
        expect(await renderFile(fixture('module.mjs'))).toBe('<module format="esm"/>');
    });

    it('should render a class component', async () => {
        expect(await renderFile(fixture('class-component.jsx'), { props: { label: 'L' } }))
            .toBe('<dashboard kind="class">L</dashboard>');
    });

    it('should resolve a relative path against cwd', async () => {
        expect(await renderFile('hello.jsx', { cwd: fixtures })).toBe('<div>Hello World!</div>');
    });

    it('should load the file again on every call', async () => {
        expect(await renderFile(fixture('hello.jsx'))).toBe(await renderFile(fixture('hello.jsx')));
    });

    it('should not report a react mismatch when the file and the renderer share react', async () => {
        const onWarning = vi.fn();

        await renderFile(fixture('typed.tsx'), { onWarning });

        expect(onWarning).not.toHaveBeenCalled();
    });
});

describe('renderFile: options', () => {
    it('should pass props to the component', async () => {
        expect(await renderFile(fixture('typed.tsx'), { props: { title: 'Errors', count: 2 } }))
            .toBe('<dashboard theme="dark"><label>Errors</label><row index="0"/><row index="1"/></dashboard>');
    });

    it('should render a named export', async () => {
        expect(await renderFile(fixture('typed.tsx'), { exportName: 'Named' })).toBe('<named/>');
    });

    it('should render an exported element', async () => {
        expect(await renderFile(fixture('typed.tsx'), { exportName: 'element' })).toBe('<element ready="true"/>');
    });

    it('should pass render options through', async () => {
        expect(await renderFile(fixture('classic-import.js'), { prettify: true, indentation: '    ', xmlDeclaration: true }))
            .toBe('<?xml version="1.0" encoding="UTF-8"?>\n<dashboard>\n    <row/>\n</dashboard>');
    });
});

describe('renderFile: errors', () => {
    it('should reject for a missing file', async () => {
        await expect(renderFile(fixture('nope.jsx'))).rejects.toThrow(
            new RenderFileError(`File ${fixture('nope.jsx')} does not exist.`)
        );
    });

    it('should reject for a missing export and list the available ones', async () => {
        await expect(renderFile(fixture('no-default.jsx'))).rejects.toThrow(
            `File ${fixture('no-default.jsx')} has no export named "default". Available exports: Only.`
        );
    });

    it('should reject for an export that is not a component or element', async () => {
        await expect(renderFile(fixture('typed.tsx'), { exportName: 'notRenderable' })).rejects.toThrow(
            `Export "notRenderable" of ${fixture('typed.tsx')} is not a React component or element.`
        );
    });

    it('should reject with the error thrown by the component', async () => {
        await expect(renderFile(fixture('throws.jsx'))).rejects.toThrow('component exploded');
    });

    it('should reject with the renderer error for an unsupported prop', async () => {
        await expect(renderFile(fixture('invalid-prop.jsx'))).rejects.toThrow('Cannot render prop "style" of <panel>');
    });

    it('should reject for a syntax error', async () => {
        await expect(renderFile(fixture('syntax-error.jsx'))).rejects.toThrow(/syntax-error\.jsx/);
    });

    it('should reject for an import that cannot be resolved', async () => {
        await expect(renderFile(fixture('missing-import.jsx'))).rejects.toThrow(/does-not-exist/);
    });
});

describe('renderFile: react resolution', () => {
    const require = createRequire(import.meta.url);

    it('should warn when the file resolves another copy of react', async () => {
        const directory = await realpath(await mkdtemp(join(tmpdir(), 'react-render-static-')));
        const reactDirectory = join(directory, 'node_modules', 'react');
        const onWarning = vi.fn();

        try {
            await mkdir(reactDirectory, { recursive: true });
            await writeFile(join(reactDirectory, 'package.json'), '{ "name": "react", "main": "index.js" }');
            await writeFile(
                join(reactDirectory, 'index.js'),
                `module.exports = require(${JSON.stringify(require.resolve('react'))});`
            );
            await writeFile(
                join(reactDirectory, 'jsx-runtime.js'),
                `module.exports = require(${JSON.stringify(require.resolve('react/jsx-runtime'))});`
            );
            await writeFile(join(directory, 'dashboard.jsx'), 'export default () => <dashboard/>;');

            expect(await renderFile(join(directory, 'dashboard.jsx'), { onWarning })).toBe('<dashboard/>');
            expect(onWarning).toHaveBeenCalledTimes(1);
            expect(onWarning.mock.calls[0]?.[0]).toContain(
                `The file resolves react to ${join(reactDirectory, 'index.js')} but the renderer uses ${require.resolve('react')}.`
            );
        }
        finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it('should fall back to its own react when the file cannot resolve one', async () => {
        const directory = await mkdtemp(join(tmpdir(), 'react-render-static-'));
        const onWarning = vi.fn();

        try {
            await writeFile(
                join(directory, 'dashboard.jsx'),
                'import { useId } from "react";\nexport default () => <dashboard hasId={useId().length > 0}/>;'
            );

            expect(await renderFile(join(directory, 'dashboard.jsx'), { onWarning })).toBe('<dashboard hasId="true"/>');
            expect(onWarning).not.toHaveBeenCalled();
        }
        finally {
            await rm(directory, { recursive: true, force: true });
        }
    });
});
