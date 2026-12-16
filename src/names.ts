const namePattern = /^[\p{L}_:][\p{L}\p{N}_:.\-·]*$/u;

export const isValidName = (name: unknown): name is string =>
    typeof name === 'string' && namePattern.test(name);

export function assertValidTagName(name: unknown): asserts name is string {
    if (!isValidName(name)) {
        throw new TypeError(`Invalid tag name ${JSON.stringify(String(name))}.`);
    }
}

export function assertValidAttributeName(name: unknown, tagName: string): asserts name is string {
    if (!isValidName(name)) {
        throw new TypeError(`Invalid attribute name ${JSON.stringify(String(name))} on <${tagName}>.`);
    }
}
