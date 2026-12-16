import 'react';

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            [tagName: string]: any;
        }
    }
}
