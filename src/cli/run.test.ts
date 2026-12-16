import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { run } from './index.js';

const fixtures = fileURLToPath(new URL('../../fixtures', import.meta.url));

const execute = async (args: string[], cwd = fixtures) => {
    let stdout = '';
    let stderr = '';

    const exitCode = await run(args, {
        cwd,
        stdout: text => {
            stdout += text;
        },
        stderr: text => {
            stderr += text;
        }
    });

    return { exitCode, stdout, stderr };
};

describe('run', () => {
    it('should print compact markup followed by a line break', async () => {
        expect(await execute(['classic-import.js'])).toEqual({
            exitCode: 0,
            stdout: '<dashboard><row/></dashboard>\n',
            stderr: ''
        });
    });

    it.each(['-p', '--prettify'])('should prettify with %s', async flag => {
        expect((await execute([flag, 'classic-import.js'])).stdout).toBe('<dashboard>\n  <row/>\n</dashboard>\n');
    });

    it.each([['-i', '4'], ['--indent', '4']])('should set the indentation with %s', async (flag, value) => {
        expect((await execute(['classic-import.js', '-p', flag, value])).stdout)
            .toBe('<dashboard>\n    <row/>\n</dashboard>\n');
    });

    it('should accept an indentation of zero', async () => {
        expect((await execute(['classic-import.js', '-p', '-i', '0'])).stdout).toBe('<dashboard>\n<row/>\n</dashboard>\n');
    });

    it.each(['-d', '--xml-declaration'])('should prepend an XML declaration with %s', async flag => {
        expect((await execute(['hello.jsx', flag])).stdout)
            .toBe('<?xml version="1.0" encoding="UTF-8"?><div>Hello World!</div>\n');
    });

    it.each(['-e', '--export'])('should render a named export with %s', async flag => {
        expect((await execute(['typed.tsx', flag, 'Named'])).stdout).toBe('<named/>\n');
    });

    it('should pass props to the component', async () => {
        expect((await execute(['typed.tsx', '--props', '{"title":"Errors","count":2}'])).stdout)
            .toBe('<dashboard theme="dark"><label>Errors</label><row index="0"/><row index="1"/></dashboard>\n');
    });

    it('should accept an absolute path', async () => {
        expect((await execute([join(fixtures, 'hello.jsx')], tmpdir())).stdout).toBe('<div>Hello World!</div>\n');
    });

    it('should print the version', async () => {
        const result = await execute(['--version']);

        expect(result.exitCode).toBe(0);
        expect(result.stdout).toMatch(/^\d+\.\d+\.\d+\n$/);
    });

    it('should print help', async () => {
        const result = await execute(['--help']);

        expect(result.exitCode).toBe(0);
        expect(result.stdout).toContain('Usage: react-render-static [options] <file>');
        expect(result.stdout).toContain('--prettify');
        expect(result.stdout).toContain('--output <file>');
    });
});

describe('run: output file', () => {
    let directory: string;

    beforeEach(async () => {
        directory = await mkdtemp(join(tmpdir(), 'react-render-static-'));
    });

    afterEach(async () => {
        await rm(directory, { recursive: true, force: true });
    });

    it.each(['-o', '--output'])('should write the markup to a file with %s', async flag => {
        const output = join(directory, 'out.xml');
        const result = await execute(['hello.jsx', flag, output]);

        expect(result).toEqual({ exitCode: 0, stdout: '', stderr: '' });
        expect(await readFile(output, 'utf8')).toBe('<div>Hello World!</div>\n');
    });

    it('should resolve a relative output path against cwd', async () => {
        const result = await execute([join(fixtures, 'hello.jsx'), '-o', 'relative.xml'], directory);

        expect(result.exitCode).toBe(0);
        expect(await readFile(join(directory, 'relative.xml'), 'utf8')).toBe('<div>Hello World!</div>\n');
    });

    it('should fail when the output directory does not exist', async () => {
        const result = await execute(['hello.jsx', '-o', join(directory, 'missing', 'out.xml')]);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('ENOENT');
    });
});

describe('run: failures', () => {
    it('should fail without a file argument', async () => {
        const result = await execute([]);

        expect(result.exitCode).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr).toContain("missing required argument 'file'");
    });

    it('should fail for an unknown option', async () => {
        const result = await execute(['hello.jsx', '--nope']);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain("unknown option '--nope'");
    });

    it.each(['abc', '-1', '1.5'])('should fail for the indentation %j', async value => {
        const result = await execute(['hello.jsx', `--indent=${value}`]);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('Expected a non-negative integer.');
    });

    it.each(['{nope', '[1]', '"text"', 'null'])('should fail for the props %j', async value => {
        const result = await execute(['hello.jsx', '--props', value]);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('Expected a JSON object.');
    });

    it('should fail with a message and no stack trace for a missing file', async () => {
        const result = await execute(['nope.jsx']);

        expect(result).toEqual({
            exitCode: 1,
            stdout: '',
            stderr: `Error occurred while trying to render nope.jsx.\nFile ${join(fixtures, 'nope.jsx')} does not exist.\n`
        });
    });

    it('should fail for a missing export', async () => {
        const result = await execute(['no-default.jsx']);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('has no export named "default". Available exports: Only.');
    });

    it('should fail with a stack trace for a component that throws', async () => {
        const result = await execute(['throws.jsx']);

        expect(result.exitCode).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr).toContain('Error occurred while trying to render throws.jsx.');
        expect(result.stderr).toContain('Error: component exploded');
        expect(result.stderr).toContain('    at ');
    });

    it('should fail for a syntax error', async () => {
        const result = await execute(['syntax-error.jsx']);

        expect(result.exitCode).toBe(1);
        expect(result.stderr).toContain('syntax-error.jsx');
    });
});
