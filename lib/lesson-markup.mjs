import { visit } from 'unist-util-visit';

// Repository-authored lessons pass objectives, examples and links as literal data.
function dataOnly(node) {
  switch (node?.type) {
    case 'Literal':
      return node.value === null || ['string','boolean','number'].includes(typeof node.value);
    case 'ArrayExpression':
      return node.elements.every(dataOnly);
    case 'ObjectExpression':
      return node.properties.every(p =>
        p.type === 'Property' && p.kind === 'init' && !p.computed && !p.method &&
        !p.shorthand && ['Identifier','Literal'].includes(p.key.type) &&
        (p.key.name ?? p.key.value) !== '__proto__' && dataOnly(p.value));
    default:
      return false;
  }
}

const labels = {
  NOTE: 'Observera', TIP: 'Tips', IMPORTANT: 'Viktigt',
  WARNING: 'Varning', CAUTION: 'Se upp', CRITICAL: 'Särskilt viktigt',
};

function formatNotice(node) {
  const first = node.children[0]?.children?.[0];
  if (first?.type !== 'text') return;
  const match = first.value.match(/^\[!([A-Z]+)\]\s*/);
  if (!match || !Object.hasOwn(labels, match[1])) return;
  first.value = first.value.slice(match[0].length);
  node.data = { hProperties: { 'data-notice': match[1] } };
  node.children.unshift({
    type: 'paragraph',
    children: [{ type: 'text', value: labels[match[1]] }],
  });
}

export default function lessonMarkup() {
  return tree => {
    // Older chapters declare imports. All components come from MdxComponents.
    tree.children = tree.children.filter(n => n.type !== 'mdxjsEsm');
    visit(tree, 'blockquote', formatNotice);
    // CommonMark skips bold punctuation inside words (e.g. mich**, um ...**).
    visit(tree, 'text', (node, index, parent) => {
      if (!node.value.includes('**')) return;
      const parts = node.value.split(/\*\*([^*\n]+)\*\*/g);
      if (parts.length === 1) return;
      const nodes = parts.map((value, i) => i % 2
        ? { type: 'strong', children: [{ type: 'text', value }] }
        : { type: 'text', value });
      parent.children.splice(index, 1, ...nodes);
      return index + nodes.length;
    });
    visit(tree, node => {
      if (['mdxjsEsm','mdxFlowExpression','mdxTextExpression'].includes(node.type)) {
        throw new Error('JavaScript expressions in lesson text are unsupported');
      }
      if (!['mdxJsxFlowElement','mdxJsxTextElement'].includes(node.type)) return;
      for (const attr of node.attributes) {
        if (attr.type !== 'mdxJsxAttribute') throw new Error('Spread props are unsupported');
        if (attr.value === null || typeof attr.value === 'string') continue;
        const body = attr.value.data?.estree?.body;
        if (body?.length !== 1 || body[0].type !== 'ExpressionStatement' || !dataOnly(body[0].expression)) {
          throw new Error('Expected literal lesson data for ' + attr.name);
        }
      }
    });
  };
}
