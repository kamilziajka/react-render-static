import { describe, expect, it } from 'vitest';

import { assertValidAttributeName, assertValidTagName, isValidName } from './names.js';

describe('isValidName', () => {
    it.each([
        'div',
        'lorem-ipsum',
        'searchWhenChanged',
        'xi:include',
        'xml:lang',
        '_private',
        'a.b',
        'h1',
        'żółw',
        'data-foo_bar.baz'
    ])('should accept %j', name => {
        expect(isValidName(name)).toBe(true);
    });

    it.each([
        '',
        'a b',
        '1a',
        '-a',
        '.a',
        'a<b',
        'a>b',
        'a"b',
        'a=b',
        'a/b',
        'a&b',
        ' a',
        'a\n'
    ])('should reject %j', name => {
        expect(isValidName(name)).toBe(false);
    });

    it.each([undefined, null, 1, {}, Symbol('a')])('should reject a non-string value', name => {
        expect(isValidName(name)).toBe(false);
    });
});

describe('assertValidTagName', () => {
    it('should pass for a valid name', () => {
        expect(() => assertValidTagName('dashboard')).not.toThrow();
    });

    it('should throw a TypeError naming the tag', () => {
        expect(() => assertValidTagName('a b')).toThrow(new TypeError('Invalid tag name "a b".'));
    });
});

describe('assertValidAttributeName', () => {
    it('should pass for a valid name', () => {
        expect(() => assertValidAttributeName('charting.chart', 'option')).not.toThrow();
    });

    it('should throw a TypeError naming the attribute and the tag', () => {
        expect(() => assertValidAttributeName('a"b', 'option'))
            .toThrow(new TypeError('Invalid attribute name "a\\"b" on <option>.'));
    });
});
