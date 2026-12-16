import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const bin = fileURLToPath(new URL('../../dist/cli/bin.js', import.meta.url));
const fixtures = fileURLToPath(new URL('../../fixtures', import.meta.url));

const execute = async (args: string[], cwd: string) => {
    try {
        const { stdout, stderr } = await execFileAsync(process.execPath, [bin, ...args], { cwd });

        return { exitCode: 0, stdout, stderr };
    }
    catch (error) {
        const { code, stdout, stderr } = error as { code: number; stdout: string; stderr: string };

        return { exitCode: code, stdout, stderr };
    }
};

describe('bin', () => {
    let directory: string;

    beforeEach(async () => {
        directory = await mkdtemp(join(tmpdir(), 'react-render-static-'));
    });

    afterEach(async () => {
        await rm(directory, { recursive: true, force: true });
    });

    it('should render a file and exit with code 0', async () => {
        expect(await execute(['with-imports.tsx', '--prettify'], fixtures)).toEqual({
            exitCode: 0,
            stdout: [
                '<dashboard>',
                '  <panel theme="dark">',
                '    <query>index=main | where a &lt; 3 &amp;&amp; b &gt; 1</query>',
                '  </panel>',
                '</dashboard>',
                ''
            ].join('\n'),
            stderr: ''
        });
    });

    it('should exit with code 1 and write to stderr on failure', async () => {
        const result = await execute(['throws.jsx'], fixtures);

        expect(result.exitCode).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr).toContain('component exploded');
    });

    it('should render a file with hooks from a directory without node_modules', async () => {
        await writeFile(
            join(directory, 'dashboard.jsx'),
            'import { useState } from "react";\nexport default () => <dashboard theme={useState("dark")[0]}/>;\n'
        );

        expect(await execute(['dashboard.jsx'], directory)).toEqual({
            exitCode: 0,
            stdout: '<dashboard theme="dark"/>\n',
            stderr: ''
        });
    });
});
