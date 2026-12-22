import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from '@mdx-js/mdx';
import lessonMarkup from '../lib/lesson-markup.mjs';

const render = source => compile(source, { remarkPlugins: [lessonMarkup] });

test('preserves lesson arrays and ignores legacy component imports', async () => {
  const js = String(await render('import LessonIntro from "@site/old";\n\n<LessonIntro goals={["Dativ", {id: "K01"}]} />'));
  assert.doesNotMatch(js, /@site/);
  assert.match(js, /Dativ/);
  assert.match(js, /K01/);
});

test('rejects computed props, spread props and inline expressions', async () => {
  for (const input of ['<LessonIntro goals={getGoals()} />', '<LessonIntro {...props} />', 'Text {value}']) {
    await assert.rejects(render(input), /literal lesson data|unsupported/);
  }
});
