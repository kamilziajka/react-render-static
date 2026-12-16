import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

import { render } from './index.js';

describe('render: no HTML semantics', () => {
    it.each([
        'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
    ])('should render children of the HTML void element <%s>', tag => {
        expect(render(createElement(tag, null, createElement('child', null, 'text'))))
            .toBe(`<${tag}><child>text</child></${tag}>`);
    });

    it('should render a link with text content', () => {
        expect(render(createElement('link', { target: '_blank' }, '/app/search?q=$click.value$')))
            .toBe('<link target="_blank">/app/search?q=$click.value$</link>');
    });

    it.each(['title', 'meta', 'link', 'style', 'script'])('should keep <%s> where it was declared', tag => {
        expect(render(createElement('table', null, createElement(tag, { id: 't' }, 'T'), createElement('row'))))
            .toBe(`<table><${tag} id="t">T</${tag}><row/></table>`);
    });

    it('should allow nesting that is invalid in HTML', () => {
        expect(render(<p><div><p><tr><li><html><body/></html></li></tr></p></div></p>))
            .toBe('<p><div><p><tr><li><html><body/></html></li></tr></p></div></p>');
    });

    it('should allow text directly inside table elements', () => {
        expect(render(<table>text<tr>more</tr></table>)).toBe('<table>text<tr>more</tr></table>');
    });

    it('should not rename className or htmlFor', () => {
        expect(render(createElement('panel', { className: 'a', htmlFor: 'b' })))
            .toBe('<panel className="a" htmlFor="b"/>');
    });

    it('should render class and for as given', () => {
        expect(render(createElement('panel', { class: 'a', for: 'b' }))).toBe('<panel class="a" for="b"/>');
    });

    it('should keep the casing of attributes', () => {
        expect(render(createElement('input', { searchWhenChanged: true, tabIndex: 1, viewBox: '0 0 1 1' })))
            .toBe('<input searchWhenChanged="true" tabIndex="1" viewBox="0 0 1 1"/>');
    });

    it('should render false for attributes that HTML treats as boolean', () => {
        expect(render(createElement('input', { disabled: false, checked: true, hidden: false })))
            .toBe('<input disabled="false" checked="true" hidden="false"/>');
    });

    it('should render a style string and reject a style object', () => {
        expect(render(createElement('html', { style: 'color: red' }))).toBe('<html style="color: red"/>');
        expect(() => render(createElement('html', { style: { color: 'red' } }))).toThrow(TypeError);
    });

    it('should render value, defaultValue and event handler names as plain attributes', () => {
        expect(render(createElement('input', { value: 'a', defaultValue: 'b', onClick: 'go()' })))
            .toBe('<input value="a" defaultValue="b" onClick="go()"/>');
    });

    it('should render textarea, select and option children as content', () => {
        expect(render(<select value="a"><option value="a">A</option><textarea>t</textarea></select>))
            .toBe('<select value="a"><option value="a">A</option><textarea>t</textarea></select>');
    });

    it('should render svg and math elements like any other tag', () => {
        expect(render(<svg><foreignObject><math/></foreignObject></svg>))
            .toBe('<svg><foreignObject><math/></foreignObject></svg>');
    });

    it('should not add a doctype or comments', () => {
        expect(render(<html><head/><body>{'a'}{'b'}</body></html>)).toBe('<html><head/><body>ab</body></html>');
    });
});
