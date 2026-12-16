import { escapeAttribute, escapeText } from './escape.js';
import { assertValidAttributeName, assertValidTagName } from './names.js';
import type { ChildNode, ElementNode, Props } from './nodes.js';

export type SerializeOptions = {
    prettify: boolean;
    indentation: string;
};

const reservedProps = new Set(['children', 'key', 'ref']);

const describeValue = (value: unknown): string => {
    if (Array.isArray(value)) {
        return 'an array';
    }

    return typeof value === 'object' ? 'an object' : `a ${typeof value}`;
};

export const serializeAttributes = (tagName: string, props: Props): string[] => {
    const attributes: string[] = [];

    for (const [name, value] of Object.entries(props)) {
        if (reservedProps.has(name) || value === undefined || value === null) {
            continue;
        }

        assertValidAttributeName(name, tagName);

        if (
            typeof value !== 'string' &&
            typeof value !== 'number' &&
            typeof value !== 'boolean' &&
            typeof value !== 'bigint'
        ) {
            throw new TypeError(
                `Cannot render prop "${name}" of <${tagName}>: expected a string, number, bigint or boolean but received ${describeValue(value)}.`
            );
        }

        attributes.push(`${name}="${escapeAttribute(String(value))}"`);
    }

    return attributes;
};

const visibleChildren = (children: ChildNode[]): ChildNode[] =>
    children.filter(child => !child.hidden);

const serializeCompact = (node: ChildNode): string => {
    if (node.kind === 'text') {
        return escapeText(node.text);
    }

    const openTag = serializeOpenTag(node);
    const content = visibleChildren(node.children).map(serializeCompact).join('');

    return content === '' ? `<${openTag}/>` : `<${openTag}>${content}</${node.type}>`;
};

const serializeOpenTag = (node: ElementNode): string => {
    assertValidTagName(node.type);

    return [node.type, ...serializeAttributes(node.type, node.props)].join(' ');
};

const serializePretty = (node: ChildNode, indentation: string, depth: number): string => {
    const prefix = indentation.repeat(depth);

    if (node.kind === 'text') {
        return `${prefix}${escapeText(node.text)}`;
    }

    const children = visibleChildren(node.children);

    if (children.length === 0 || children.some(child => child.kind === 'text')) {
        return `${prefix}${serializeCompact(node)}`;
    }

    const openTag = serializeOpenTag(node);
    const content = children
        .map(child => serializePretty(child, indentation, depth + 1))
        .join('\n');

    return `${prefix}<${openTag}>\n${content}\n${prefix}</${node.type}>`;
};

export const serialize = (nodes: ChildNode[], options: SerializeOptions): string => {
    const children = visibleChildren(nodes);

    if (!options.prettify || children.some(child => child.kind === 'text')) {
        return children.map(serializeCompact).join('');
    }

    return children
        .map(child => serializePretty(child, options.indentation, 0))
        .join('\n');
};
