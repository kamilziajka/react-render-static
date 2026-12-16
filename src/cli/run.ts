import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { Command, CommanderError, InvalidArgumentError } from 'commander';

import { renderFile, RenderFileError } from './render-file.js';

export type RunIo = {
    stdout: (text: string) => void;
    stderr: (text: string) => void;
    cwd: string;
};

type CliOptions = {
    prettify: boolean;
    indent: number;
    xmlDeclaration: boolean;
    export: string;
    props: Record<string, unknown>;
    output?: string;
};

const defaultIo: RunIo = {
    stdout: text => process.stdout.write(text),
    stderr: text => process.stderr.write(text),
    cwd: process.cwd()
};

const readVersion = (): string => {
    const packageJson: unknown = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));

    return (packageJson as { version: string }).version;
};

const parseIndent = (value: string): number => {
    const indent = Number(value);

    if (!Number.isInteger(indent) || indent < 0) {
        throw new InvalidArgumentError('Expected a non-negative integer.');
    }

    return indent;
};

const parseProps = (value: string): Record<string, unknown> => {
    let props: unknown;

    try {
        props = JSON.parse(value);
    }
    catch {
        throw new InvalidArgumentError('Expected a JSON object.');
    }

    if (typeof props !== 'object' || props === null || Array.isArray(props)) {
        throw new InvalidArgumentError('Expected a JSON object.');
    }

    return props as Record<string, unknown>;
};

const formatError = (error: unknown): string => {
    if (error instanceof RenderFileError) {
        return error.message;
    }

    return error instanceof Error ? (error.stack ?? error.message) : String(error);
};

export const run = async (args: string[], io: Partial<RunIo> = {}): Promise<number> => {
    const { stdout, stderr, cwd } = { ...defaultIo, ...io };
    let exitCode = 0;

    const program = new Command()
        .name('react-render-static')
        .description('Render a React component file to static XML or HTML markup.')
        .version(readVersion())
        .argument('<file>', 'file that exports a React component or element')
        .option('-p, --prettify', 'put each element on its own indented line', false)
        .option('-i, --indent <spaces>', 'number of spaces per indentation level when prettifying', parseIndent, 2)
        .option('-d, --xml-declaration', 'prepend an XML declaration', false)
        .option('-e, --export <name>', 'name of the export to render', 'default')
        .option('--props <json>', 'JSON object passed to the component as props', parseProps, {})
        .option('-o, --output <file>', 'write the markup to a file instead of standard output')
        .exitOverride()
        .configureOutput({
            writeOut: stdout,
            writeErr: stderr
        })
        .action(async (file: string, options: CliOptions) => {
            try {
                const markup = await renderFile(file, {
                    cwd,
                    prettify: options.prettify,
                    indentation: ' '.repeat(options.indent),
                    xmlDeclaration: options.xmlDeclaration,
                    exportName: options.export,
                    props: options.props,
                    onWarning: message => stderr(`Warning: ${message}\n`)
                });

                if (options.output === undefined) {
                    stdout(`${markup}\n`);
                    return;
                }

                await writeFile(resolve(cwd, options.output), `${markup}\n`);
            }
            catch (error) {
                stderr(`Error occurred while trying to render ${file}.\n${formatError(error)}\n`);
                exitCode = 1;
            }
        });

    try {
        await program.parseAsync(args, { from: 'user' });
    }
    catch (error) {
        if (error instanceof CommanderError) {
            return error.exitCode;
        }

        throw error;
    }

    return exitCode;
};
