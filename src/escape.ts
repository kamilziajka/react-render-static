const textReplacements: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;'
};

const attributeReplacements: Record<string, string> = {
    ...textReplacements,
    '"': '&quot;',
    '\t': '&#9;',
    '\n': '&#10;',
    '\r': '&#13;'
};

export const escapeText = (value: string): string =>
    value.replace(/[&<>]/g, character => textReplacements[character] ?? character);

export const escapeAttribute = (value: string): string =>
    value.replace(/[&<>"\t\n\r]/g, character => attributeReplacements[character] ?? character);
