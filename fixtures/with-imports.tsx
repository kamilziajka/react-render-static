import { Panel } from './parts/panel.js';
import { query, ThemeContext } from './parts/theme.js';
import settings from './settings.json';

export default () => (
    <ThemeContext value={settings.theme}>
        <dashboard>
            <Panel>
                <query>{query}</query>
            </Panel>
        </dashboard>
    </ThemeContext>
);
