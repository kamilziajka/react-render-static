import { describe, expect, it } from 'vitest';

import { render } from './index.js';

describe('render: options', () => {
    const tree = (
        <span>
            <div>hello world</div>
            <div>test</div>
        </span>
    );

    it('should render compact markup by default', () => {
        expect(render(tree)).toBe('<span><div>hello world</div><div>test</div></span>');
    });

    it('should render compact markup for an empty options object', () => {
        expect(render(tree, {})).toBe('<span><div>hello world</div><div>test</div></span>');
    });

    it('should prettify the output', () => {
        expect(render(tree, { prettify: true })).toBe(
            '<span>\n' +
            '  <div>hello world</div>\n' +
            '  <div>test</div>\n' +
            '</span>'
        );
    });

    it('should not prettify when prettify is false', () => {
        expect(render(tree, { prettify: false, indentation: '    ' }))
            .toBe('<span><div>hello world</div><div>test</div></span>');
    });

    it('should use a custom indentation', () => {
        expect(render(tree, { prettify: true, indentation: '\t' })).toBe(
            '<span>\n' +
            '\t<div>hello world</div>\n' +
            '\t<div>test</div>\n' +
            '</span>'
        );
    });

    it('should not alter text content when prettifying', () => {
        const query = 'index=main\n    | stats count by host\n';

        expect(render(<search><query>{query}</query></search>, { prettify: true }))
            .toBe(`<search>\n  <query>${query}</query>\n</search>`);
    });

    it('should keep mixed content on one line when prettifying', () => {
        expect(render(<a><b>one <i>two</i> three</b></a>, { prettify: true }))
            .toBe('<a>\n  <b>one <i>two</i> three</b>\n</a>');
    });

    it('should put multiple roots on separate lines when prettifying', () => {
        expect(render(<><a/><b><c/></b></>, { prettify: true })).toBe('<a/>\n<b>\n  <c/>\n</b>');
    });

    it('should prepend an XML declaration', () => {
        expect(render(<a/>, { xmlDeclaration: true })).toBe('<?xml version="1.0" encoding="UTF-8"?><a/>');
    });

    it('should put the XML declaration on its own line when prettifying', () => {
        expect(render(<a><b/></a>, { xmlDeclaration: true, prettify: true }))
            .toBe('<?xml version="1.0" encoding="UTF-8"?>\n<a>\n  <b/>\n</a>');
    });

    it('should not prepend an XML declaration when the option is false', () => {
        expect(render(<a/>, { xmlDeclaration: false })).toBe('<a/>');
    });
});
