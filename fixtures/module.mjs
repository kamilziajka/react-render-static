import { createElement, memo } from 'react';

export default memo(() => createElement('module', { format: 'esm' }));
