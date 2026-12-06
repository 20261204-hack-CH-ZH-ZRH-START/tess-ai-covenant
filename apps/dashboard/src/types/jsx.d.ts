declare namespace JSX {
  type Element = Record<string, unknown>;
  type ReactNode = Element | string | number | boolean | null | undefined | readonly ReactNode[];

  interface ElementAttributesProperty {
    props: Record<string, unknown>;
  }

  interface ElementChildrenAttribute {
    children: unknown;
  }

  interface IntrinsicAttributes {
    key?: string | number;
  }

  interface HtmlAttrs extends IntrinsicAttributes {
    id?: string;
    className?: string;
    role?: string;
    tabIndex?: number;
    title?: string;
    lang?: string;
    type?: 'button' | 'submit' | 'reset' | string;
    disabled?: boolean;
    href?: string;
    rel?: string;
    target?: string;
    name?: string;
    content?: string;
    charSet?: string;
    'data-theme'?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    'aria-live'?: 'off' | 'polite' | 'assertive';
    'aria-expanded'?: boolean;
    'aria-current'?: string | boolean;
    onClick?: () => void;
    children?: ReactNode;
  }

  interface IntrinsicElements {
    html: HtmlAttrs;
    head: HtmlAttrs;
    body: HtmlAttrs;
    meta: HtmlAttrs;
    link: HtmlAttrs;
    title: HtmlAttrs;
    main: HtmlAttrs;
    header: HtmlAttrs;
    footer: HtmlAttrs;
    nav: HtmlAttrs;
    section: HtmlAttrs;
    article: HtmlAttrs;
    aside: HtmlAttrs;
    div: HtmlAttrs;
    span: HtmlAttrs;
    p: HtmlAttrs;
    h1: HtmlAttrs;
    h2: HtmlAttrs;
    h3: HtmlAttrs;
    h4: HtmlAttrs;
    ul: HtmlAttrs;
    ol: HtmlAttrs;
    li: HtmlAttrs;
    dl: HtmlAttrs;
    dt: HtmlAttrs;
    dd: HtmlAttrs;
    code: HtmlAttrs;
    pre: HtmlAttrs;
    strong: HtmlAttrs;
    small: HtmlAttrs;
    button: HtmlAttrs;
    a: HtmlAttrs;
    table: HtmlAttrs;
    thead: HtmlAttrs;
    tbody: HtmlAttrs;
    tr: HtmlAttrs;
    th: HtmlAttrs;
    td: HtmlAttrs;
  }
}

declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}
