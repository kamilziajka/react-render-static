import { Component, createElement, useState, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { render } from './index.js';

class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
    override state: { message: string | null } = { message: null };

    static getDerivedStateFromError(error: Error) {
        return { message: error.message };
    }

    override render() {
        return this.state.message === null ? this.props.children : <caught>{this.state.message}</caught>;
    }
}

describe('render: errors', () => {
    it('should rethrow the error thrown by a function component', () => {
        const error = new Error('bad');
        const Bad = () => {
            throw error;
        };

        expect(() => render(<div><Bad/></div>)).toThrow(error);
    });

    it('should rethrow the error thrown by a class component', () => {
        class Bad extends Component {
            override render(): ReactNode {
                throw new RangeError('bad class');
            }
        }

        expect(() => render(<Bad/>)).toThrow(new RangeError('bad class'));
    });

    it('should rethrow a non-error value', () => {
        const Bad = () => {
            throw 'plain string';
        };

        expect(() => render(<Bad/>)).toThrow('plain string');
    });

    it('should rethrow the error thrown in a layout effect', () => {
        class Bad extends Component {
            override componentDidMount() {
                throw new Error('bad mount');
            }

            override render() {
                return <a/>;
            }
        }

        expect(() => render(<Bad/>)).toThrow('bad mount');
    });

    it('should let an error boundary handle the error', () => {
        const Bad = () => {
            throw new Error('handled');
        };

        expect(render(<page><Boundary><Bad/></Boundary><ok/></page>))
            .toBe('<page><caught>handled</caught><ok/></page>');
    });

    it('should throw for an element type that is not a component or a string', () => {
        expect(() => render(createElement(undefined as never))).toThrow(/Element type is invalid/);
    });

    it('should throw for an object child', () => {
        expect(() => render(<a>{{ a: 1 } as never}</a>)).toThrow(/Objects are not valid as a React child/);
    });

    it('should keep working after a failed render', () => {
        const Bad = () => {
            throw new Error('bad');
        };

        expect(() => render(<Bad/>)).toThrow('bad');
        expect(render(<a/>)).toBe('<a/>');
    });
});

describe('render: isolation', () => {
    it('should return the same output for repeated renders', () => {
        const node = <a><b id="1">text</b></a>;

        expect(render(node)).toBe(render(node));
    });

    it('should not share state between renders', () => {
        const Counter = () => {
            const [count, setCount] = useState(0);

            if (count === 0) {
                setCount(1);
            }

            return <counter count={count}/>;
        };

        expect(render(<Counter/>)).toBe('<counter count="1"/>');
        expect(render(<Counter/>)).toBe('<counter count="1"/>');
    });

    it('should not mutate the element passed in', () => {
        const props = { id: 'a', children: 'text' };
        const node = createElement('row', props);

        render(node);

        expect(props).toEqual({ id: 'a', children: 'text' });
    });
});
