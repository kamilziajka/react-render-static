import { createContext, createElement, use, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { render } from './index.js';

type TimeRange = { earliest: string; latest: string };

const TimeRangeContext = createContext<TimeRange>({ earliest: '-24h', latest: 'now' });

const Search = ({ query }: { query: string }) => {
    const { earliest, latest } = use(TimeRangeContext);

    return (
        <search>
            <query>{query}</query>
            <earliest>{earliest}</earliest>
            <latest>{latest}</latest>
        </search>
    );
};

const Option = ({ name, children }: { name: string; children: ReactNode }) =>
    createElement('option', { name }, children);

const Chart = ({ title, query, type }: { title: string; query: string; type: 'line' | 'column' }) => (
    <chart>
        <title>{title}</title>
        <Search query={query}/>
        <Option name="charting.chart">{type}</Option>
        <Option name="charting.legend.placement">bottom</Option>
    </chart>
);

const Panel = ({ depends, children }: { depends?: string; children: ReactNode }) => (
    <row>
        <panel depends={depends}>{children}</panel>
    </row>
);

const TimeInput = ({ token }: { token: string }) => {
    const { earliest, latest } = use(TimeRangeContext);

    return createElement(
        'input',
        { type: 'time', token, searchWhenChanged: true },
        <label>Time range</label>,
        <default>
            <earliest>{earliest}</earliest>
            <latest>{latest}</latest>
        </default>
    );
};

const Dashboard = ({ services }: { services: string[] }) => (
    <TimeRangeContext value={{ earliest: '-7d@d', latest: 'now' }}>
        <dashboard version="1.1" theme="dark">
            <label>Errors & latency</label>
            {createElement('fieldset', { submitButton: false }, <TimeInput token="time"/>)}
            {services.map(service => (
                <Panel key={service} depends={service === 'api' ? '$show_api$' : undefined}>
                    <Chart
                        title={`${service}: errors`}
                        type="line"
                        query={`index=main service="${service}" status>=500 | timechart count by host`}
                    />
                    <drilldown>
                        {createElement('link', { target: '_blank' }, `/app/search/search?q=service=${service}&earliest=$earliest$`)}
                    </drilldown>
                </Panel>
            ))}
        </dashboard>
    </TimeRangeContext>
);

describe('render: Splunk Simple XML dashboard', () => {
    it('should render a dashboard built from components', () => {
        expect(render(<Dashboard services={['api', 'web']}/>, { prettify: true })).toBe([
            '<dashboard version="1.1" theme="dark">',
            '  <label>Errors &amp; latency</label>',
            '  <fieldset submitButton="false">',
            '    <input type="time" token="time" searchWhenChanged="true">',
            '      <label>Time range</label>',
            '      <default>',
            '        <earliest>-7d@d</earliest>',
            '        <latest>now</latest>',
            '      </default>',
            '    </input>',
            '  </fieldset>',
            '  <row>',
            '    <panel depends="$show_api$">',
            '      <chart>',
            '        <title>api: errors</title>',
            '        <search>',
            '          <query>index=main service="api" status&gt;=500 | timechart count by host</query>',
            '          <earliest>-7d@d</earliest>',
            '          <latest>now</latest>',
            '        </search>',
            '        <option name="charting.chart">line</option>',
            '        <option name="charting.legend.placement">bottom</option>',
            '      </chart>',
            '      <drilldown>',
            '        <link target="_blank">/app/search/search?q=service=api&amp;earliest=$earliest$</link>',
            '      </drilldown>',
            '    </panel>',
            '  </row>',
            '  <row>',
            '    <panel>',
            '      <chart>',
            '        <title>web: errors</title>',
            '        <search>',
            '          <query>index=main service="web" status&gt;=500 | timechart count by host</query>',
            '          <earliest>-7d@d</earliest>',
            '          <latest>now</latest>',
            '        </search>',
            '        <option name="charting.chart">line</option>',
            '        <option name="charting.legend.placement">bottom</option>',
            '      </chart>',
            '      <drilldown>',
            '        <link target="_blank">/app/search/search?q=service=web&amp;earliest=$earliest$</link>',
            '      </drilldown>',
            '    </panel>',
            '  </row>',
            '</dashboard>'
        ].join('\n'));
    });

    it('should render the same dashboard as compact markup', () => {
        const output = render(<Dashboard services={['api']}/>);

        expect(output).not.toContain('\n');
        expect(output.startsWith('<dashboard version="1.1" theme="dark"><label>Errors &amp; latency</label>')).toBe(true);
        expect(output.endsWith('</row></dashboard>')).toBe(true);
    });

    it('should render a dashboard without panels', () => {
        expect(render(<Dashboard services={[]}/>)).toBe(
            '<dashboard version="1.1" theme="dark">' +
            '<label>Errors &amp; latency</label>' +
            '<fieldset submitButton="false">' +
            '<input type="time" token="time" searchWhenChanged="true">' +
            '<label>Time range</label>' +
            '<default><earliest>-7d@d</earliest><latest>now</latest></default>' +
            '</input>' +
            '</fieldset>' +
            '</dashboard>'
        );
    });
});
