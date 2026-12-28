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

test('renders Swedish notices while preserving the original title and body', async () => {
  for (const kind of ['NOTE', 'WARNING', 'TIP', 'CAUTION', 'IMPORTANT', 'CRITICAL']) {
    const js = String(await render(`> [!${kind}] Rubrik\n> Innehåll`));
    assert.doesNotMatch(js, /\[!/);
    assert.match(js, /data-notice/);
    assert.match(js, /Rubrik/);
    assert.match(js, /Innehåll/);
  }
});

test('formats punctuation but preserves linguistic asterisks', async () => {
  const js = String(await render("Ich weiß**, dass** du kommst. \\*Falsch"));
  assert.match(js, /strong/);
  assert.doesNotMatch(js, /\*\*/);
  assert.match(js, /\*Falsch/);
});
