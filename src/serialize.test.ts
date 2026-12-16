import { describe, expect, it } from 'vitest';

import { createElementNode, createTextNode, type ChildNode, type Props } from './nodes.js';
import { serialize, serializeAttributes } from './serialize.js';

const element = (type: string, props: Props = {}, children: ChildNode[] = []) => {
    const node = createElementNode(type, props);
    node.children = children;
    return node;
};

const text = (value: string) => createTextNode(value);

const compact = { prettify: false, indentation: '  ' };
const pretty = { prettify: true, indentation: '  ' };

describe('serializeAttributes', () => {
    it('should return an empty list for no props', () => {
        expect(serializeAttributes('div', {})).toEqual([]);
    });

    it('should stringify a string', () => {
        expect(serializeAttributes('div', { lorem: 'ipsum' })).toEqual(['lorem="ipsum"']);
    });

    it('should stringify an empty string', () => {
        expect(serializeAttributes('div', { lorem: '' })).toEqual(['lorem=""']);
    });

    it('should stringify numbers', () => {
        expect(serializeAttributes('div', { a: 42, b: 0, c: -1.5, d: NaN }))
            .toEqual(['a="42"', 'b="0"', 'c="-1.5"', 'd="NaN"']);
    });

    it('should stringify a bigint', () => {
        expect(serializeAttributes('div', { big: 9007199254740993n })).toEqual(['big="9007199254740993"']);
    });

    it('should stringify both booleans', () => {
        expect(serializeAttributes('div', { yes: true, no: false })).toEqual(['yes="true"', 'no="false"']);
    });

    it('should keep the order of props', () => {
        expect(serializeAttributes('div', { c: '1', a: 2, b: true })).toEqual(['c="1"', 'a="2"', 'b="true"']);
    });

    it('should omit undefined and null', () => {
        expect(serializeAttributes('div', { a: undefined, b: null, c: 'x' })).toEqual(['c="x"']);
    });

    it('should omit children, key and ref', () => {
        expect(serializeAttributes('div', { children: 'x', key: 'k', ref: () => {}, id: 'a' })).toEqual(['id="a"']);
    });

    it('should escape values', () => {
        expect(serializeAttributes('option', { name: 'a "b" & <c>' }))
            .toEqual(['name="a &quot;b&quot; &amp; &lt;c&gt;"']);
    });

    it('should keep attribute names as written', () => {
        expect(serializeAttributes('input', { searchWhenChanged: true, className: 'x', htmlFor: 'y', 'xml:lang': 'en' }))
            .toEqual(['searchWhenChanged="true"', 'className="x"', 'htmlFor="y"', 'xml:lang="en"']);
    });

    it.each([
        ['an object', { a: 1 }],
        ['an array', [1, 2]],
        ['a function', () => 1],
        ['a symbol', Symbol('s')]
    ])('should throw for %s', (description, value) => {
        expect(() => serializeAttributes('panel', { depends: value })).toThrow(new TypeError(
            `Cannot render prop "depends" of <panel>: expected a string, number, bigint or boolean but received ${description}.`
        ));
    });

    it('should throw for an invalid attribute name', () => {
        expect(() => serializeAttributes('panel', { 'a b': 1 })).toThrow('Invalid attribute name "a b" on <panel>.');
    });

    it('should not validate the name of an omitted prop', () => {
        expect(serializeAttributes('panel', { 'a b': undefined })).toEqual([]);
    });
});

describe('serialize', () => {
    it('should return an empty string for no nodes', () => {
        expect(serialize([], compact)).toBe('');
        expect(serialize([], pretty)).toBe('');
    });

    it('should self-close an element without children', () => {
        expect(serialize([element('div')], compact)).toBe('<div/>');
    });

    it('should self-close an element whose only child is an empty text', () => {
        expect(serialize([element('div', {}, [text('')])], compact)).toBe('<div/>');
    });

    it('should render attributes and content', () => {
        expect(serialize([element('div', { lorem: 'ipsum', dolor: 'sit' }, [text('hey ho')])], compact))
            .toBe('<div lorem="ipsum" dolor="sit">hey ho</div>');
    });

    it('should escape text', () => {
        expect(serialize([element('query', {}, [text('a < b && c')])], compact))
            .toBe('<query>a &lt; b &amp;&amp; c</query>');
    });

    it('should concatenate sibling nodes', () => {
        expect(serialize([element('a'), text('x'), element('b')], compact)).toBe('<a/>x<b/>');
    });

    it('should skip hidden nodes', () => {
        const hiddenElement = element('a');
        const hiddenText = text('x');
        hiddenElement.hidden = true;
        hiddenText.hidden = true;

        expect(serialize([hiddenElement, element('b', {}, [hiddenText])], compact)).toBe('<b/>');
        expect(serialize([hiddenElement, element('b', {}, [hiddenText])], pretty)).toBe('<b/>');
    });

    it('should throw for an invalid tag name', () => {
        expect(() => serialize([element('a b')], compact)).toThrow('Invalid tag name "a b".');
        expect(() => serialize([element('a', {}, [element('<b>')])], pretty)).toThrow('Invalid tag name "<b>".');
    });

    it('should put child elements on separate indented lines when prettifying', () => {
        const tree = element('a', {}, [
            element('b', { id: '1' }),
            element('c', {}, [element('d')])
        ]);

        expect(serialize([tree], pretty)).toBe([
            '<a>',
            '  <b id="1"/>',
            '  <c>',
            '    <d/>',
            '  </c>',
            '</a>'
        ].join('\n'));
    });

    it('should keep an element with a text child on one line when prettifying', () => {
        const tree = element('a', {}, [
            element('b', {}, [text('hello world')]),
            element('c', {}, [text('x '), element('d'), text(' y')])
        ]);

        expect(serialize([tree], pretty)).toBe([
            '<a>',
            '  <b>hello world</b>',
            '  <c>x <d/> y</c>',
            '</a>'
        ].join('\n'));
    });

    it('should keep whitespace inside text when prettifying', () => {
        const tree = element('a', {}, [element('query', {}, [text('index=main\n| stats count')])]);

        expect(serialize([tree], pretty)).toBe('<a>\n  <query>index=main\n| stats count</query>\n</a>');
    });

    it('should use the given indentation', () => {
        const tree = element('a', {}, [element('b', {}, [element('c')])]);

        expect(serialize([tree], { prettify: true, indentation: '\t' })).toBe('<a>\n\t<b>\n\t\t<c/>\n\t</b>\n</a>');
    });

    it('should put root elements on separate lines when prettifying', () => {
        expect(serialize([element('a'), element('b', {}, [element('c')])], pretty)).toBe('<a/>\n<b>\n  <c/>\n</b>');
    });

    it('should not reformat roots that include text when prettifying', () => {
        expect(serialize([element('a', {}, [element('b')]), text(' x')], pretty)).toBe('<a><b/></a> x');
    });
});
