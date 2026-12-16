import {
    Activity,
    Children,
    cloneElement,
    Component,
    createContext,
    forwardRef,
    isValidElement,
    lazy,
    memo,
    Profiler,
    PureComponent,
    StrictMode,
    Suspense,
    use,
    type ReactElement,
    type ReactNode
} from 'react';
import { describe, expect, it, vi } from 'vitest';

import { render } from './index.js';

describe('render: function components', () => {
    it('should render a component', () => {
        const Train = () => <marquee>choo choo</marquee>;

        expect(render(<div><Train/></div>)).toBe('<div><marquee>choo choo</marquee></div>');
    });

    it('should render components with props', () => {
        const Item = ({ value }: { value: string }) => <li>{value}</li>;
        const node = (
            <ul>
                <Item value="aaa"/>
                <Item value="bbb"/>
                <Item value="ccc"/>
            </ul>
        );

        expect(render(node)).toBe('<ul><li>aaa</li><li>bbb</li><li>ccc</li></ul>');
    });

    it('should render nested components', () => {
        const ComponentA = ({ value }: { value: string }) => <h1 color="red">{value}</h1>;
        const ComponentB = ({ x }: { x: string }) => <iframe><ComponentA value={x}/></iframe>;
        const ComponentC = () => <ComponentB x="wat"/>;

        expect(render(<div><ComponentC/></div>)).toBe('<div><iframe><h1 color="red">wat</h1></iframe></div>');
    });

    it('should render children passed to a component', () => {
        const Panel = ({ title, children }: { title: string; children?: ReactNode }) => (
            <panel>
                <title>{title}</title>
                {children}
            </panel>
        );

        expect(render(<Panel title="Errors"><chart/><table/></Panel>))
            .toBe('<panel><title>Errors</title><chart/><table/></panel>');
    });

    it('should render a render prop', () => {
        const Repeat = ({ times, children }: { times: number; children: (index: number) => ReactNode }) => (
            <>{Array.from({ length: times }, (_value, index) => children(index))}</>
        );

        expect(render(<Repeat times={3}>{index => <row key={index} index={index}/>}</Repeat>))
            .toBe('<row index="0"/><row index="1"/><row index="2"/>');
    });

    it.each([null, undefined, false, true, ''])('should render nothing for a component returning %j', value => {
        const Empty = () => value as ReactNode;

        expect(render(<a><Empty/></a>)).toBe('<a/>');
    });

    it('should render a component returning a string, a number or an array', () => {
        const Text = () => 'text';
        const Count = () => 3;
        const List = () => [<a key="a"/>, <b key="b"/>];

        expect(render(<x><Text/><Count/><List/></x>)).toBe('<x>text3<a/><b/></x>');
    });

    it('should support conditional rendering and lists', () => {
        const Rows = ({ hosts, showTotal }: { hosts: string[]; showTotal: boolean }) => (
            <table>
                {hosts.map(host => <row key={host} host={host}/>)}
                {showTotal && <total count={hosts.length}/>}
                {hosts.length === 0 ? <empty/> : null}
            </table>
        );

        expect(render(<Rows hosts={['a', 'b']} showTotal/>))
            .toBe('<table><row host="a"/><row host="b"/><total count="2"/></table>');
        expect(render(<Rows hosts={[]} showTotal={false}/>)).toBe('<table><empty/></table>');
    });

    it('should support the Children helpers and cloneElement', () => {
        const Numbered = ({ children }: { children: ReactNode }) => (
            <list count={Children.count(children)}>
                {Children.map(children, (child, index) =>
                    isValidElement(child) ? cloneElement(child as ReactElement<{ index: number }>, { index }) : child
                )}
            </list>
        );

        expect(render(<Numbered><item/><item/></Numbered>))
            .toBe('<list count="2"><item index="0"/><item index="1"/></list>');
    });

    it('should call a component once per render', () => {
        const Spy = vi.fn(() => <a/>);

        render(<Spy/>);

        expect(Spy).toHaveBeenCalledTimes(1);
    });
});

describe('render: class components', () => {
    it('should render a class component', () => {
        class Row extends Component<{ value: string }> {
            override render() {
                return <row>{this.props.value}</row>;
            }
        }

        expect(render(<Row value="hi"/>)).toBe('<row>hi</row>');
    });

    it('should render a pure component', () => {
        class Row extends PureComponent<{ value: string }> {
            override render() {
                return <row>{this.props.value}</row>;
            }
        }

        expect(render(<Row value="hi"/>)).toBe('<row>hi</row>');
    });

    it('should use initial state and getDerivedStateFromProps', () => {
        class Counter extends Component<{ start: number }, { count: number; doubled: number }> {
            override state = { count: 1, doubled: 0 };

            static getDerivedStateFromProps(props: { start: number }) {
                return { doubled: props.start * 2 };
            }

            override render() {
                return <counter count={this.state.count} doubled={this.state.doubled}/>;
            }
        }

        expect(render(<Counter start={21}/>)).toBe('<counter count="1" doubled="42"/>');
    });

    it('should apply state set in componentDidMount', () => {
        class Late extends Component<object, { phase: string }> {
            override state = { phase: 'initial' };

            override componentDidMount() {
                this.setState({ phase: 'mounted' });
            }

            override render() {
                return <phase>{this.state.phase}</phase>;
            }
        }

        expect(render(<Late/>)).toBe('<phase>mounted</phase>');
    });

    it('should call componentWillUnmount before returning', () => {
        const unmounted = vi.fn();

        class Tracked extends Component {
            override componentWillUnmount() {
                unmounted();
            }

            override render() {
                return <a/>;
            }
        }

        render(<Tracked/>);

        expect(unmounted).toHaveBeenCalledTimes(1);
    });

    it('should read context through contextType', () => {
        const Theme = createContext('light');

        class Themed extends Component {
            static override contextType = Theme;
            declare context: string;

            override render() {
                return <dashboard theme={this.context}/>;
            }
        }

        expect(render(<Theme value="dark"><Themed/></Theme>)).toBe('<dashboard theme="dark"/>');
    });
});

describe('render: component wrappers', () => {
    it('should render a memo component', () => {
        const Row = memo(({ id }: { id: string }) => <row id={id}/>);

        expect(render(<Row id="a"/>)).toBe('<row id="a"/>');
    });

    it('should render a forwardRef component', () => {
        const Row = forwardRef<unknown, { id: string }>(({ id }, _ref) => <row id={id}/>);

        expect(render(<Row id="a"/>)).toBe('<row id="a"/>');
    });

    it('should render a memo of a forwardRef component', () => {
        const Row = memo(forwardRef<unknown, { id: string }>(({ id }, _ref) => <row id={id}/>));

        expect(render(<Row id="a"/>)).toBe('<row id="a"/>');
    });

    it('should pass ref as a prop to a function component', () => {
        const Row = ({ ref }: { ref?: unknown }) => <row hasRef={ref !== undefined}/>;

        expect(render(<Row ref={() => {}}/>)).toBe('<row hasRef="true"/>');
    });

    it('should render through StrictMode and Profiler', () => {
        const node = (
            <StrictMode>
                <Profiler id="p" onRender={() => {}}>
                    <a/>
                </Profiler>
            </StrictMode>
        );

        expect(render(node)).toBe('<a/>');
    });
});

describe('render: context', () => {
    const Theme = createContext('light');

    it('should use the default value without a provider', () => {
        const Themed = () => <dashboard theme={use(Theme)}/>;

        expect(render(<Themed/>)).toBe('<dashboard theme="light"/>');
    });

    it('should provide a value with the context itself', () => {
        const Themed = () => <dashboard theme={use(Theme)}/>;

        expect(render(<Theme value="dark"><Themed/></Theme>)).toBe('<dashboard theme="dark"/>');
    });

    it('should provide a value with Provider and read it with Consumer', () => {
        const node = (
            <Theme.Provider value="dark">
                <Theme.Consumer>{theme => <dashboard theme={theme}/>}</Theme.Consumer>
            </Theme.Provider>
        );

        expect(render(node)).toBe('<dashboard theme="dark"/>');
    });

    it('should use the nearest provider', () => {
        const Themed = () => <panel theme={use(Theme)}/>;
        const node = (
            <Theme value="dark">
                <Themed/>
                <Theme value="neon"><Themed/></Theme>
                <Themed/>
            </Theme>
        );

        expect(render(node)).toBe('<panel theme="dark"/><panel theme="neon"/><panel theme="dark"/>');
    });

    it('should not leak a provided value into the next render', () => {
        const Themed = () => <panel theme={use(Theme)}/>;

        render(<Theme value="dark"><Themed/></Theme>);

        expect(render(<Themed/>)).toBe('<panel theme="light"/>');
    });
});

describe('render: suspense and activity', () => {
    it('should render the content of a boundary when nothing suspends', () => {
        expect(render(<Suspense fallback={<loading/>}><a/></Suspense>)).toBe('<a/>');
    });

    it('should render the fallback of a boundary that suspends', () => {
        const pending = new Promise<string>(() => {});
        const Data = () => <data>{use(pending)}</data>;

        expect(render(<Suspense fallback={<loading/>}><shown/><Data/></Suspense>)).toBe('<loading/>');
    });

    it('should render the fallback only for the boundary that suspends', () => {
        const pending = new Promise<string>(() => {});
        const Data = () => <data>{use(pending)}</data>;
        const node = (
            <page>
                <Suspense fallback={<loading id="a"/>}><ready/></Suspense>
                <Suspense fallback={<loading id="b"/>}><Data/></Suspense>
            </page>
        );

        expect(render(node)).toBe('<page><ready/><loading id="b"/></page>');
    });

    it('should render the fallback for a lazy component', () => {
        const Lazy = lazy(async () => ({ default: () => <loaded/> }));

        expect(render(<Suspense fallback="loading"><Lazy/></Suspense>)).toBe('loading');
    });

    it('should render a visible Activity and skip a hidden one', () => {
        expect(render(<Activity mode="visible"><a/></Activity>)).toBe('<a/>');
        expect(render(<x><Activity mode="hidden"><a/></Activity><b/></x>)).toBe('<x><b/></x>');
    });
});
