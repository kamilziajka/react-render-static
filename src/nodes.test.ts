import { describe, expect, it } from 'vitest';

import {
    appendChildNode,
    createContainerNode,
    createElementNode,
    createTextNode,
    insertChildNodeBefore,
    removeChildNode
} from './nodes.js';

describe('nodes', () => {
    it('should create an empty container', () => {
        expect(createContainerNode()).toEqual({ kind: 'container', children: [] });
    });

    it('should create an element node', () => {
        expect(createElementNode('row', { id: 'a' })).toEqual({
            kind: 'element',
            type: 'row',
            props: { id: 'a' },
            children: [],
            hidden: false
        });
    });

    it('should create a text node', () => {
        expect(createTextNode('hey')).toEqual({ kind: 'text', text: 'hey', hidden: false });
    });

    it('should append children in order', () => {
        const parent = createElementNode('row', {});
        const first = createTextNode('a');
        const second = createTextNode('b');

        appendChildNode(parent, first);
        appendChildNode(parent, second);

        expect(parent.children).toEqual([first, second]);
    });

    it('should move an already appended child to the end', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');
        const second = createTextNode('b');

        appendChildNode(parent, first);
        appendChildNode(parent, second);
        appendChildNode(parent, first);

        expect(parent.children).toEqual([second, first]);
    });

    it('should insert a child before another child', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');
        const second = createTextNode('b');
        const third = createTextNode('c');

        appendChildNode(parent, first);
        appendChildNode(parent, third);
        insertChildNodeBefore(parent, second, third);

        expect(parent.children).toEqual([first, second, third]);
    });

    it('should move an existing child when inserting it before another child', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');
        const second = createTextNode('b');
        const third = createTextNode('c');

        appendChildNode(parent, first);
        appendChildNode(parent, second);
        appendChildNode(parent, third);
        insertChildNodeBefore(parent, third, first);

        expect(parent.children).toEqual([third, first, second]);
    });

    it('should append when the reference child is missing', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');
        const second = createTextNode('b');

        appendChildNode(parent, first);
        insertChildNodeBefore(parent, second, createTextNode('missing'));

        expect(parent.children).toEqual([first, second]);
    });

    it('should remove a child', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');
        const second = createTextNode('b');

        appendChildNode(parent, first);
        appendChildNode(parent, second);
        removeChildNode(parent, first);

        expect(parent.children).toEqual([second]);
    });

    it('should ignore removing a child that is not attached', () => {
        const parent = createContainerNode();
        const first = createTextNode('a');

        appendChildNode(parent, first);
        removeChildNode(parent, createTextNode('b'));

        expect(parent.children).toEqual([first]);
    });
});
