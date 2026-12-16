import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';

import { render } from './index.js';

describe('render: primitives', () => {
    it.each([
        ['undefined', undefined],
        ['null', null],
        ['true', true],
        ['false', false],
        ['an empty string', ''],
        ['an empty array', []]
    ])('should render %s as an empty string', (_name, node) => {
        expect(render(node)).toBe('');
    });

    it('should render a string', () => {
        expect(render('hey')).toBe('hey');
    });

    it('should render a string with emojis', () => {
        expect(render('hello world 🍫 poop 💩 test')).toBe('hello world 🍫 poop 💩 test');
    });

    it('should escape a string', () => {
        expect(render('1 < 2 & 3 > 2')).toBe('1 &lt; 2 &amp; 3 &gt; 2');
    });

    it('should render numbers', () => {
        expect(render(1337)).toBe('1337');
        expect(render(0)).toBe('0');
        expect(render(-1.5)).toBe('-1.5');
    });

    it('should render a bigint', () => {
        expect(render(10n)).toBe('10');
    });
});

describe('render: collections', () => {
    it('should render an array of elements', () => {
        const nodes = [
            <div key="a"/>,
            <span key="b"/>,
            <form key="c">hello</form>
        ];

        expect(render(nodes)).toBe('<div/><span/><form>hello</form>');
    });

    it('should render an array of mixed values', () => {
        const nodes = [<a key="a"/>, 'txt', 5, null, undefined, false, true, 7n, <b key="b"/>];

        expect(render(nodes)).toBe('<a/>txt57<b/>');
    });

    it('should render nested arrays', () => {
        const nodes = [[<a key="a"/>, [<b key="b"/>]], [[<c key="c"/>]]];

        expect(render(nodes)).toBe('<a/><b/><c/>');
    });

    it('should render an iterable', () => {
        const nodes = new Set([<a key="a"/>, <b key="b"/>]);

        expect(render(nodes)).toBe('<a/><b/>');
    });

    it('should render a fragment', () => {
        const node = (
            <Fragment>
                <div/>
                <span/>
                <form>hello</form>
            </Fragment>
        );

        expect(render(node)).toBe('<div/><span/><form>hello</form>');
    });

    it('should render a fragment defined using short syntax', () => {
        const node = (
            <>
                <div/>
                <span/>
                <form>hello</form>
            </>
        );

        expect(render(node)).toBe('<div/><span/><form>hello</form>');
    });

    it('should render nested and keyed fragments', () => {
        const node = (
            <a>
                <>
                    <Fragment key="x"><b/></Fragment>
                    <><c/><>text</></>
                </>
            </a>
        );

        expect(render(node)).toBe('<a><b/><c/>text</a>');
    });

    it('should render an empty fragment as an empty string', () => {
        expect(render(<></>)).toBe('');
    });
});

describe('render: tags', () => {
    it('should render an unknown tag', () => {
        expect(render(<foo/>)).toBe('<foo/>');
    });

    it('should render a tag with a dash', () => {
        expect(render(<lorem-ipsum answer={42}/>)).toBe('<lorem-ipsum answer="42"/>');
    });

    it('should render a namespaced tag and attribute', () => {
        expect(render(createElement('xi:include', { 'xml:lang': 'en', href: 'a.xml' })))
            .toBe('<xi:include xml:lang="en" href="a.xml"/>');
    });

    it('should keep the casing of a tag', () => {
        expect(render(createElement('camelCase', null, createElement('UPPER'))))
            .toBe('<camelCase><UPPER/></camelCase>');
    });

    it('should render a tag with a child', () => {
        expect(render(<bar>hello</bar>)).toBe('<bar>hello</bar>');
    });

    it('should render nested tags', () => {
        expect(render(<div><strong>hello 123</strong></div>)).toBe('<div><strong>hello 123</strong></div>');
    });

    it('should render a deep tree', () => {
        let node = <leaf/>;

        for (let depth = 0; depth < 200; depth++) {
            node = <level>{node}</level>;
        }

        expect(render(node)).toBe(`${'<level>'.repeat(200)}<leaf/>${'</level>'.repeat(200)}`);
    });

    it('should render many siblings in order', () => {
        const items = Array.from({ length: 500 }, (_value, index) => <item key={index} index={index}/>);
        const expected = Array.from({ length: 500 }, (_value, index) => `<item index="${index}"/>`).join('');

        expect(render(<list>{items}</list>)).toBe(`<list>${expected}</list>`);
    });

    it('should throw for an invalid tag name', () => {
        expect(() => render(createElement('a b'))).toThrow(new TypeError('Invalid tag name "a b".'));
        expect(() => render(createElement('a><script'))).toThrow(TypeError);
    });
});

describe('render: text content', () => {
    it('should join adjacent text children without separators', () => {
        expect(render(<a>{'a'}{'b'}{1}{2n}</a>)).toBe('<a>ab12</a>');
    });

    it('should render zero as text', () => {
        expect(render(<row>{0}</row>)).toBe('<row>0</row>');
    });

    it('should skip null, undefined and boolean children', () => {
        expect(render(<row>{null}{undefined}{true}{false}</row>)).toBe('<row/>');
    });

    it('should self-close a tag with an empty string child', () => {
        expect(render(<row>{''}</row>)).toBe('<row/>');
    });

    it('should keep a whitespace-only child', () => {
        expect(render(<row>{' '}</row>)).toBe('<row> </row>');
    });

    it('should escape text children', () => {
        expect(render(<query>index=main | where a &lt; 3 &amp;&amp; b &gt; 1</query>))
            .toBe('<query>index=main | where a &lt; 3 &amp;&amp; b &gt; 1</query>');
    });

    it('should keep quotes in text', () => {
        expect(render(<query>{'host="a" OR host=\'b\''}</query>)).toBe('<query>host="a" OR host=\'b\'</query>');
    });

    it('should keep nested string values with whitespace', () => {
        const text = `test
        of a magic
        | text with
        | indentation
        
        `;

        expect(render(<div><span><h2>{text}</h2></span></div>)).toBe(`<div><span><h2>${text}</h2></span></div>`);
    });

    it('should render text between elements', () => {
        expect(render(<p>a <b>b</b> c <i/> d</p>)).toBe('<p>a <b>b</b> c <i/> d</p>');
    });
});

describe('render: attributes', () => {
    it('should render string, number, bigint and boolean values', () => {
        expect(render(<panel a="x" b={1} c={2n} d={true} e={false}/>))
            .toBe('<panel a="x" b="1" c="2" d="true" e="false"/>');
    });

    it('should render a valueless JSX attribute as true', () => {
        expect(render(<panel enabled/>)).toBe('<panel enabled="true"/>');
    });

    it('should render an empty string value', () => {
        expect(render(<panel depends=""/>)).toBe('<panel depends=""/>');
    });

    it('should omit undefined and null values', () => {
        expect(render(<panel depends={undefined} rejects={null} id="p"/>)).toBe('<panel id="p"/>');
    });

    it('should not render key or ref', () => {
        expect(render(<panel key="k" ref={() => {}} id="p"/>)).toBe('<panel id="p"/>');
    });

    it('should keep the order of attributes', () => {
        expect(render(<panel z="1" a="2" m="3"/>)).toBe('<panel z="1" a="2" m="3"/>');
    });

    it('should escape attribute values', () => {
        expect(render(createElement('option', { name: 'say "hi" & <go>' })))
            .toBe('<option name="say &quot;hi&quot; &amp; &lt;go&gt;"/>');
    });

    it('should escape line breaks and tabs in attribute values', () => {
        expect(render(createElement('option', { name: 'a\nb\tc' }))).toBe('<option name="a&#10;b&#9;c"/>');
    });

    it('should render attribute names with dots, dashes and colons', () => {
        expect(render(createElement('option', { 'charting.chart': 'line', 'data-x': 1, 'xml:space': 'preserve' })))
            .toBe('<option charting.chart="line" data-x="1" xml:space="preserve"/>');
    });

    it.each([
        ['an object', { color: 'red' }],
        ['an array', ['a']],
        ['a function', () => {}],
        ['a symbol', Symbol('s')]
    ])('should throw for %s value', (description, value) => {
        expect(() => render(createElement('panel', { depends: value }))).toThrow(new TypeError(
            `Cannot render prop "depends" of <panel>: expected a string, number, bigint or boolean but received ${description}.`
        ));
    });

    it('should throw for dangerouslySetInnerHTML', () => {
        expect(() => render(createElement('panel', { dangerouslySetInnerHTML: { __html: '<b/>' } })))
            .toThrow('Cannot render prop "dangerouslySetInnerHTML" of <panel>');
    });

    it('should throw for an invalid attribute name', () => {
        expect(() => render(createElement('panel', { 'a b': 1 })))
            .toThrow(new TypeError('Invalid attribute name "a b" on <panel>.'));
    });
});
