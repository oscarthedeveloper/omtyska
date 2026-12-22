import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
// @ts-expect-error – shared with the Node test suite
import lessonMarkup from '@/lib/lesson-markup.mjs';
import rehypeSlug from 'rehype-slug';
// @ts-expect-error – custom rehype plugin without TS declarations
import rehypeWrapTables from '@/lib/rehype-wrap-tables.mjs';
import remarkGfm from 'remark-gfm';
import mdxComponents from './MdxComponents';

export default async function Mdx({
  source,
  hideDrill = false,
}: {
  source: string;
  hideDrill?: boolean;
}) {
  const components = hideDrill
    ? { ...mdxComponents, Drill: () => null }
    : mdxComponents;

  // Only local, version-controlled MDX is supported.
  const { default: Lesson } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, lessonMarkup],
    rehypePlugins: [rehypeSlug, rehypeWrapTables],
  });
  return <Lesson components={components} />;
}
