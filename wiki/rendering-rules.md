---
type: "Reference"
title: "Rendering rules"
description: "How react-render-static turns nodes, tags, attributes and text into markup, including escaping and prettified output."
---

# Rendering rules

## Nodes

| Node | Output |
|---|---|
| `null`, `undefined`, `true`, `false` | nothing |
| string | the escaped string |
| number, bigint | its decimal string, for example `0` renders `0` |
| array or iterable | its items in order, with nothing between them |
| fragment | its children |
| element with a string type | a tag |
| element with a component type | whatever the component renders |

Adjacent text children are concatenated without separators or comments: `<a>{'a'}{'b'}{1}</a>` renders `<a>ab1</a>`.

## Tags

- The tag name is written exactly as given, including its casing.
- An element whose content is empty is self-closing: `<row/>`. Content is empty when there are no children, when all children render nothing or when the only text is an empty string.
- An element with content has an opening and a closing tag: `<row>text</row>`. Whitespace-only text counts as content.
- No element is treated as void. `link`, `input`, `br`, `img` and the other HTML void elements render their children like any other tag.
- No element is hoisted or reordered. `title`, `meta`, `link`, `style` and `script` stay where they are declared.
- No nesting is rejected. Any element can be a child of any other element.
- No doctype and no comments are added.

## Attributes

Each prop of an element with a string type becomes an attribute, in the order of the props.

| Prop value | Output |
|---|---|
| string | `name="value"` with the value escaped. An empty string renders `name=""`. |
| number, bigint | `name="<decimal string>"` |
| `true` | `name="true"` |
| `false` | `name="false"` |
| `undefined`, `null` | the attribute is omitted |
| object, array, function, symbol | `TypeError` |

- The props `children`, `key` and `ref` never become attributes.
- Attribute names are written exactly as given. `className` renders `className`, `htmlFor` renders `htmlFor` and casing is kept.
- No prop has special handling. `style`, `value`, `defaultValue`, `checked`, `dangerouslySetInnerHTML` and event handler props follow the table above, so a `style` string renders and a `style` object throws.

## Names

Tag names and attribute names must match this pattern, otherwise `render` throws a `TypeError`:

- first character: a Unicode letter, `_` or `:`
- following characters: Unicode letters, Unicode digits, `_`, `:`, `.`, `-` or `·`

`xi:include`, `xml:lang`, `lorem-ipsum`, `charting.chart` and `searchWhenChanged` are valid. Names containing whitespace, `<`, `>`, `"`, `=`, `/` or `&` and names starting with a digit, `-` or `.` are invalid. The name of an attribute that is omitted because its value is `undefined` or `null` is not checked.

## Escaping

| Context | Character | Output |
|---|---|---|
| text and attribute values | `&` | `&amp;` |
| text and attribute values | `<` | `&lt;` |
| text and attribute values | `>` | `&gt;` |
| attribute values | `"` | `&quot;` |
| attribute values | tab | `&#9;` |
| attribute values | line feed | `&#10;` |
| attribute values | carriage return | `&#13;` |

Everything else is written unchanged, including single quotes, double quotes in text, whitespace in text and non-ASCII characters. Existing entities are not recognised: `&amp;` in a string renders `&amp;amp;`.

There is no way to emit raw markup, CDATA sections, comments or processing instructions from the tree.

## Prettified output

With `prettify: true`:

- An element whose visible children are all elements is written as an opening tag, one line per child indented one level deeper and a closing tag at the element's own indentation.
- An element with no children or with at least one text child is written on a single line exactly as in compact output. Its text, including line breaks inside it, is not changed.
- Root nodes are separated by a line break. If any root node is text, the whole output is written in compact form.
- Lines are separated by `\n`. There is no trailing line break.

```tsx
render(<a><b id="1"/><c>text <d/></c></a>, { prettify: true });
```

```xml
<a>
  <b id="1"/>
  <c>text <d/></c>
</a>
```
