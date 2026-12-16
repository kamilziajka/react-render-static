import {
    createContext,
    use,
    useActionState,
    useCallback,
    useContext,
    useDebugValue,
    useDeferredValue,
    useEffect,
    useEffectEvent,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useMemo,
    useOptimistic,
    useReducer,
    useRef,
    useState,
    useSyncExternalStore,
    useTransition
} from 'react';
import { describe, expect, it, vi } from 'vitest';

import { render } from './index.js';

describe('render: hooks', () => {
    it('should render the initial value of useState', () => {
        const Counter = () => {
            const [count] = useState(5);
            const [lazy] = useState(() => 'lazy');

            return <counter count={count} lazy={lazy}/>;
        };

        expect(render(<Counter/>)).toBe('<counter count="5" lazy="lazy"/>');
    });

    it('should render the initial value of useReducer', () => {
        const Counter = () => {
            const [state] = useReducer((current: number, step: number) => current + step, 3, initial => initial * 2);

            return <counter count={state}/>;
        };

        expect(render(<Counter/>)).toBe('<counter count="6"/>');
    });

    it('should apply a state update made during render', () => {
        const Counter = () => {
            const [count, setCount] = useState(0);

            if (count < 3) {
                setCount(count + 1);
            }

            return <counter count={count}/>;
        };

        expect(render(<Counter/>)).toBe('<counter count="3"/>');
    });

    it('should support useMemo, useCallback and useRef', () => {
        const Total = ({ values }: { values: number[] }) => {
            const total = useMemo(() => values.reduce((sum, value) => sum + value, 0), [values]);
            const format = useCallback((value: number) => `${value} events`, []);
            const ref = useRef('ref');

            return <total source={ref.current}>{format(total)}</total>;
        };

        expect(render(<Total values={[1, 2, 3]}/>)).toBe('<total source="ref">6 events</total>');
    });

    it('should support useContext and use with a context', () => {
        const Theme = createContext('light');
        const Themed = () => <panel a={useContext(Theme)} b={use(Theme)}/>;

        expect(render(<Theme value="dark"><Themed/></Theme>)).toBe('<panel a="dark" b="dark"/>');
    });

    it('should generate unique ids with useId', () => {
        const Field = () => <field id={useId()}/>;
        const output = render(<><Field/><Field/></>);
        const ids = [...output.matchAll(/id="([^"]+)"/g)].map(match => match[1]);

        expect(ids).toHaveLength(2);
        expect(new Set(ids).size).toBe(2);
    });

    it('should keep ids unique across renders in one process', () => {
        const Field = () => <field id={useId()}/>;

        expect(render(<Field/>)).not.toBe(render(<Field/>));
    });

    it('should add the identifier prefix to ids', () => {
        const Field = () => <field id={useId()}/>;

        expect(render(<Field/>, { identifierPrefix: 'dash-' })).toMatch(/^<field id="_dash-r_[0-9a-z]+_"\/>$/);
    });

    it('should support useSyncExternalStore', () => {
        const Store = () => {
            const value = useSyncExternalStore(() => () => {}, () => 'snapshot', () => 'server');

            return <store>{value}</store>;
        };

        expect(render(<Store/>)).toBe('<store>snapshot</store>');
    });

    it('should support useTransition, useDeferredValue, useOptimistic and useActionState', () => {
        const Modern = () => {
            const [isPending] = useTransition();
            const deferred = useDeferredValue('deferred');
            const [optimistic] = useOptimistic('optimistic');
            const [state, , isActionPending] = useActionState(async (previous: string) => previous, 'state');

            return (
                <modern
                    pending={isPending}
                    deferred={deferred}
                    optimistic={optimistic}
                    state={state}
                    actionPending={isActionPending}
                />
            );
        };

        expect(render(<Modern/>)).toBe(
            '<modern pending="false" deferred="deferred" optimistic="optimistic" state="state" actionPending="false"/>'
        );
    });

    it('should support useDebugValue, useImperativeHandle and useEffectEvent', () => {
        const Quiet = ({ ref }: { ref?: React.Ref<{ focus: () => void }> }) => {
            useDebugValue('debug');
            useImperativeHandle(ref, () => ({ focus: () => {} }));
            const onEvent = useEffectEvent(() => {});

            useEffect(() => {
                onEvent();
            }, []);

            return <quiet/>;
        };

        expect(render(<Quiet ref={() => {}}/>)).toBe('<quiet/>');
    });

    it('should support custom hooks', () => {
        const useHosts = (prefix: string) => {
            const [hosts] = useState(['a', 'b']);

            return useMemo(() => hosts.map(host => `${prefix}-${host}`), [hosts, prefix]);
        };

        const Hosts = () => <>{useHosts('web').map(host => <host key={host}>{host}</host>)}</>;

        expect(render(<Hosts/>)).toBe('<host>web-a</host><host>web-b</host>');
    });
});

describe('render: effects', () => {
    it('should apply state set in useLayoutEffect', () => {
        const Phase = () => {
            const [phase, setPhase] = useState('initial');

            useLayoutEffect(() => {
                setPhase('layout');
            }, []);

            return <phase>{phase}</phase>;
        };

        expect(render(<Phase/>)).toBe('<phase>layout</phase>');
    });

    it('should not apply state set in useEffect', () => {
        const Phase = () => {
            const [phase, setPhase] = useState('initial');

            useEffect(() => {
                setPhase('effect');
            }, []);

            return <phase>{phase}</phase>;
        };

        expect(render(<Phase/>)).toBe('<phase>initial</phase>');
    });

    it('should run effects and their cleanups before returning', () => {
        const calls: string[] = [];

        const Tracked = () => {
            useLayoutEffect(() => {
                calls.push('layout');
                return () => {
                    calls.push('layout cleanup');
                };
            }, []);

            useEffect(() => {
                calls.push('effect');
                return () => {
                    calls.push('effect cleanup');
                };
            }, []);

            return <a/>;
        };

        render(<Tracked/>);

        expect(calls).toEqual(['layout', 'effect', 'layout cleanup', 'effect cleanup']);
    });

    it('should not run timers or leave work scheduled after returning', async () => {
        const rendered = vi.fn();

        const Phase = () => {
            const [phase, setPhase] = useState('initial');
            rendered(phase);

            useEffect(() => {
                setPhase('effect');
            }, []);

            return <phase>{phase}</phase>;
        };

        render(<Phase/>);
        const callsAfterRender = rendered.mock.calls.length;
        await new Promise(resolve => setTimeout(resolve, 20));

        expect(rendered.mock.calls.length).toBe(callsAfterRender);
    });
});
