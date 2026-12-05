/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import babel, {
  babelSmartSpace,
  remarkSmartSpace,
  type TextNode,
} from '#root/src/plugins/smart-space';

const babelPlugin = babelSmartSpace();

type JsxNode = Record<string, unknown>;

type TextPath = {
  key: string;
  node: { extra?: Record<string, unknown>; type: string; value: string };
  parent: { children: JsxNode[] };
};

// Drives the real visitor: the SUT only reads key, node and parent.children.
const visit = babelPlugin.visitor.JSXText as unknown as (path: TextPath) => void;

const createElement = (name: string) => ({
  openingElement: { name: { name, type: 'JSXIdentifier' } },
  type: 'JSXElement',
});

const createExpression = (name: string) => ({
  expression: { name, type: 'Identifier' },
  type: 'JSXExpressionContainer',
});

const createFragment = () => ({ fragment: {}, type: 'JSXFragment' });

const createText = (value: string) => ({ type: 'JSXText', value });

const rewrite = (node: TextPath['node'], children: JsxNode[]): void => {
  visit({ key: String(children.indexOf(node)), node, parent: { children } });
};

describe('plugins.smart-space.babel', () => {
  test('reports the name babel uses to merge a plugin registered twice', () => {
    expect(babelPlugin.name).toBe('smart-space');
  });

  test('visits JSXText and registers no other visitor', () => {
    expect(Object.keys(babelPlugin.visitor)).toEqual(['JSXText']);
  });

  test('ignores text nodes that do not contain newlines', () => {
    const node = createText('hello world');
    rewrite(node, [node]);
    expect(node.value).toBe('hello world');
  });

  test('collapses boundary runs completely when next to parent tags (stock JSX behavior)', () => {
    const node = createText('  \n  content  \n  ');
    rewrite(node, [node]);
    expect(node.value).toBe('content');
  });

  test('collapses an interior newline run down to a single space', () => {
    const node = createText('word1  \n  word2');
    rewrite(node, [node]);
    expect(node.value).toBe('word1 word2');
  });

  test('keeps trailing space if text ends in a word and an inline element follows', () => {
    const node = createText('from  \n  ');
    rewrite(node, [node, createElement('Link')]);
    expect(node.value).toBe('from ');
  });

  test('retains stock deletion for trailing run beside a block element', () => {
    const node = createText('text  \n  ');
    rewrite(node, [node, createElement('div')]);
    expect(node.value).toBe('text');
  });

  test('keeps trailing space when an expression container follows', () => {
    const node = createText('fake.  \n  ');
    rewrite(node, [node, createExpression('expr')]);
    expect(node.value).toBe('fake. ');
  });

  test('retains stock deletion for a trailing run at the end of its parent', () => {
    // last child: there is no following sibling, so isInline receives undefined.
    const node = createText('text  \n  ');
    rewrite(node, [node]);
    expect(node.value).toBe('text');
  });

  test('keeps trailing space when text ends in punctuation and an inline element follows', () => {
    const node = createText('dimensions of:  \n  ');
    rewrite(node, [node, createElement('span')]);
    expect(node.value).toBe('dimensions of: ');
  });

  test('retains stock deletion for trailing run when it ends in a non-breaking space', () => {
    const node = createText('text\u00a0\n  ');
    rewrite(node, [node, createElement('span')]);
    expect(node.value).toBe('text\u00a0');
  });

  test('retains stock deletion for trailing run beside a fragment sibling', () => {
    const node = createText('text  \n  ');
    rewrite(node, [node, createFragment()]);
    expect(node.value).toBe('text');
  });

  test('keeps a leading space when text opens with a word', () => {
    const node = createText('  \n  word');
    rewrite(node, [createElement('span'), node]);
    expect(node.value).toBe(' word');
  });

  test('keeps a leading space when text opens with an opening bracket', () => {
    const node = createText('  \n  (parenthetical)');
    rewrite(node, [createElement('span'), node]);
    expect(node.value).toBe(' (parenthetical)');
  });

  test('deletes leading space for punctuation to bind tight to the previous element', () => {
    const node = createText('  \n  , then');
    rewrite(node, [createElement('Link'), node]);
    expect(node.value).toBe(', then');
  });

  test('turns a whitespace-only node between two inline elements into a single space', () => {
    const node = createText('   \n   ');
    rewrite(node, [createElement('b'), node, createElement('i')]);
    expect(node.value).toBe(' ');
  });

  test('preserves stock deletion on whitespace-only node beside a block element', () => {
    const node = createText('   \n   ');
    rewrite(node, [createElement('b'), node, createElement('div')]);
    expect(node.value).toBe('   \n   ');
  });

  test('mirrors value into extra.raw and extra.rawValue so the generator stays honest', () => {
    const node = {
      extra: { raw: 'word1  \n  word2', rawValue: 'word1  \n  word2' },
      type: 'JSXText',
      value: 'word1  \n  word2',
    };
    rewrite(node, [node]);

    // babel-generator prints extra.raw, so a stale raw would leak the old spacing.
    expect(node.value).toBe('word1 word2');
    expect(node.extra.raw).toBe('word1 word2');
    expect(node.extra.rawValue).toBe('word1 word2');
  });

  test('rewrites value on nodes that carry no generator extras', () => {
    const node = createText('word1  \n  word2');
    rewrite(node, [node]);
    expect(node.value).toBe('word1 word2');
    expect('extra' in node).toBe(false);
  });
});

describe('plugins.smart-space.plugin', () => {
  type WebpackConfig = {
    mergeStrategy: Record<string, string>;
    module: { rules: Record<string, unknown>[] };
  };

  const configure = (isServer: boolean): WebpackConfig =>
    (babel().configureWebpack as (_config: unknown, server: boolean) => WebpackConfig)(
      {},
      isServer,
    );

  test('exposes the plugin name docusaurus registers', () => {
    expect((babel() as unknown as { name: string }).name).toBe('smart-space');
  });

  test('prepends its rule before the stock SWC JS rule', () => {
    expect(configure(false).mergeStrategy).toEqual({ 'module.rules': 'prepend' });
  });

  test('returns exactly one pre-loader rule', () => {
    expect(configure(false).module.rules).toHaveLength(1);
  });

  test('labels the babel caller by build target', () => {
    const options = configure(false).module.rules[0].options as {
      caller: { name: string };
    };
    const serverOptions = configure(true).module.rules[0].options as {
      caller: { name: string };
    };
    expect(options.caller.name).toBe('client');
    expect(serverOptions.caller.name).toBe('server');
  });

  test('disables babelrc and config file lookups', () => {
    const options = configure(false).module.rules[0].options as {
      babelrc: boolean;
      configFile: boolean;
    };
    expect(options.babelrc).toBe(false);
    expect(options.configFile).toBe(false);
  });

  test('registers the smart-space babel plugin and the docusaurus preset', () => {
    const options = configure(false).module.rules[0].options as {
      plugins: { name: string }[];
      presets: string[];
    };
    expect(options.plugins).toHaveLength(1);
    expect(options.plugins[0].name).toBe('smart-space');
    expect(options.presets).toHaveLength(1);
    expect(options.presets[0]).toContain('babel/preset');
  });

  test('scopes the rewrite to the site and the docusaurus packages', () => {
    const rule = configure(false).module.rules[0];
    expect(rule.enforce).toBe('pre');
    expect(String(rule.test)).toBe('/\\.[jt]sx?$/i');
    const exclude = rule.exclude as RegExp;
    expect(exclude.test('/repo/node_modules/@docusaurus/core/lib/x.js')).toBe(false);
    expect(exclude.test('/repo/node_modules/left-pad/index.js')).toBe(true);
  });
});

describe('plugins.smart-space.remark', () => {
  const Plugin = remarkSmartSpace();

  test('recursively processes raw arrays found inside generic node properties', () => {
    const tree = {
      body: [{ children: [{ type: 'JSXText', value: 'word1  \n  word2' }], type: 'JSXElement' }],
      type: 'Program',
    };
    Plugin(tree);

    // Verifies that the nested element inside the generic array was successfully visited and
    // rewritten.
    expect((tree.body[0].children as TextNode[])[0].value).toBe('word1 word2');
  });

  test('should ignore text nodes that do not contain newlines', () => {
    const tree = { children: [{ type: 'JSXText', value: 'hello world' }], type: 'JSXElement' };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('hello world');
  });

  test('collapses boundary runs completely when next to parent tags (stock JSX behavior)', () => {
    const tree = {
      children: [{ type: 'JSXText', value: '  \n  content  \n  ' }],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('content');
  });

  test('collapses an interior newline run down to a single space', () => {
    const tree = {
      children: [{ type: 'JSXText', value: 'word1  \n  word2' }],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('word1 word2');
  });

  test('keeps trailing space if text ends in a word and an inline element follows', () => {
    const tree = {
      children: [{ type: 'JSXText', value: 'from  \n  ' }, createElement('Link')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('from ');
  });

  test('retains stock deletion for trailing run beside a block element', () => {
    const tree = {
      children: [{ type: 'JSXText', value: 'text  \n  ' }, createElement('div')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('text');
  });

  test('retains stock deletion for trailing run beside a non-JSXElement object node', () => {
    const tree = {
      children: [
        { type: 'JSXText', value: 'text  \n  ' },
        { tagName: 'div', type: 'element' },
      ],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('text');
  });

  test('keeps trailing space when text ends in punctuation and an inline element follows', () => {
    const tree = {
      children: [{ type: 'JSXText', value: 'dimensions of:  \n  ' }, createElement('span')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('dimensions of: ');
  });

  test('retains stock deletion for trailing run when it ends in a non-breaking space', () => {
    const tree = {
      children: [{ type: 'JSXText', value: 'text\u00a0\n  ' }, createElement('span')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[0].value).toBe('text\u00a0');
  });

  test('keeps a leading space when text opens with a word', () => {
    const tree = {
      children: [createElement('span'), { type: 'JSXText', value: '  \n  word' }],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe(' word');
  });

  test('keeps a leading space when text opens with an opening bracket', () => {
    const tree = {
      children: [createElement('span'), { type: 'JSXText', value: '  \n  (parenthetical)' }],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe(' (parenthetical)');
  });

  test('deletes leading space for punctuation to bind tight to the previous element', () => {
    const tree = {
      children: [createElement('Link'), { type: 'JSXText', value: '  \n  , then' }],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe(', then');
  });

  test('turns a whitespace-only node between two inline elements into a single space', () => {
    const tree = {
      children: [createElement('b'), { type: 'JSXText', value: '   \n   ' }, createElement('i')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe(' ');
  });

  test('preserves stock deletion on whitespace-only node if not strictly between two inline elements', () => {
    const tree = {
      children: [createElement('b'), { type: 'JSXText', value: '   \n   ' }, createElement('div')],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe('   \n   ');
  });

  test('keeps raw in sync with value when the remark node carries raw', () => {
    const tree = {
      children: [{ raw: 'word1  \n  word2', type: 'JSXText', value: 'word1  \n  word2' }],
      type: 'JSXElement',
    };
    Plugin(tree);

    // The rehype serializer prints raw, so it must mirror the rewritten value.
    expect((tree.children as TextNode[])[0].value).toBe('word1 word2');
    expect((tree.children[0] as TextNode & { raw?: string }).raw).toBe('word1 word2');
  });

  test('skips invalid children entries while still rewriting valid siblings', () => {
    const tree = {
      children: [null, { type: 'JSXText', value: 'word1  \n  word2' }, 'stray'],
      type: 'JSXElement',
    };
    Plugin(tree);
    expect((tree.children as TextNode[])[1].value).toBe('word1 word2');
  });
});
