import { describe, expect, it } from 'vitest';

import { escapeAttribute, escapeText } from './escape.js';

describe('escapeText', () => {
    it('should leave plain text untouched', () => {
        expect(escapeText('hello world 123')).toBe('hello world 123');
    });

    it('should escape ampersands and angle brackets', () => {
        expect(escapeText('a < 3 & b > 1')).toBe('a &lt; 3 &amp; b &gt; 1');
    });

    it('should escape every occurrence', () => {
        expect(escapeText('<<&&>>')).toBe('&lt;&lt;&amp;&amp;&gt;&gt;');
    });

    it('should escape an ampersand of an existing entity', () => {
        expect(escapeText('&amp;')).toBe('&amp;amp;');
    });

    it('should keep quotes and whitespace', () => {
        expect(escapeText('say "hi" and \'bye\'\n\tend')).toBe('say "hi" and \'bye\'\n\tend');
    });

    it('should keep unicode characters', () => {
        expect(escapeText('zażółć 🍫 日本語')).toBe('zażółć 🍫 日本語');
    });

    it('should handle an empty string', () => {
        expect(escapeText('')).toBe('');
    });
});

describe('escapeAttribute', () => {
    it('should leave a plain value untouched', () => {
        expect(escapeAttribute('charting.chart')).toBe('charting.chart');
    });

    it('should escape ampersands, angle brackets and double quotes', () => {
        expect(escapeAttribute('say "hi" & <go>')).toBe('say &quot;hi&quot; &amp; &lt;go&gt;');
    });

    it('should keep single quotes', () => {
        expect(escapeAttribute('it\'s')).toBe('it\'s');
    });

    it('should escape whitespace that attribute value normalization would change', () => {
        expect(escapeAttribute('a\tb\nc\rd')).toBe('a&#9;b&#10;c&#13;d');
    });

    it('should keep spaces', () => {
        expect(escapeAttribute('a  b')).toBe('a  b');
    });

    it('should handle an empty string', () => {
        expect(escapeAttribute('')).toBe('');
    });
});
