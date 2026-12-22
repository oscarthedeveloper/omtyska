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

export default function lessonMarkup() {
  return tree => {
    // Older chapters declare imports. All components come from MdxComponents.
    tree.children = tree.children.filter(n => n.type !== 'mdxjsEsm');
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
