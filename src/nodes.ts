export type Props = Record<string, unknown>;

export type ElementNode = {
    kind: 'element';
    type: string;
    props: Props;
    children: ChildNode[];
    hidden: boolean;
};

export type TextNode = {
    kind: 'text';
    text: string;
    hidden: boolean;
};

export type ChildNode = ElementNode | TextNode;

export type ContainerNode = {
    kind: 'container';
    children: ChildNode[];
};

export type ParentNode = ElementNode | ContainerNode;

export const createContainerNode = (): ContainerNode => ({
    kind: 'container',
    children: []
});

export const createElementNode = (type: string, props: Props): ElementNode => ({
    kind: 'element',
    type,
    props,
    children: [],
    hidden: false
});

export const createTextNode = (text: string): TextNode => ({
    kind: 'text',
    text,
    hidden: false
});

export const appendChildNode = (parent: ParentNode, child: ChildNode): void => {
    removeChildNode(parent, child);
    parent.children.push(child);
};

export const insertChildNodeBefore = (parent: ParentNode, child: ChildNode, beforeChild: ChildNode): void => {
    removeChildNode(parent, child);
    const index = parent.children.indexOf(beforeChild);

    if (index === -1) {
        parent.children.push(child);
        return;
    }

    parent.children.splice(index, 0, child);
};

export const removeChildNode = (parent: ParentNode, child: ChildNode): void => {
    const index = parent.children.indexOf(child);

    if (index !== -1) {
        parent.children.splice(index, 1);
    }
};
