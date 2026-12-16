import { useState } from 'react';

type Props = {
    title?: string;
    count?: number;
};

const Dashboard = ({ title = 'Untitled', count = 1 }: Props) => {
    const [theme] = useState<'dark' | 'light'>('dark');

    return (
        <dashboard theme={theme}>
            <label>{title}</label>
            {Array.from({ length: count }, (_value, index) => <row key={index} index={index}/>)}
        </dashboard>
    );
};

export default Dashboard;

export const Named = () => <named/>;

export const element = <element ready/>;

export const notRenderable = 42;
