import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { isValidAnalysis } from '../components/book/ai/use-error-analysis';
import { enLineOf, PERSONAS } from '../components/book/ai/use-persona-chat';
import { buildSpans } from '../components/book/ai/use-story-maker';
import { evalPronunciation, onceEnd, toneCls } from '../components/book/speaking/use-speech-recognizer';

const SPEAKING_FILES = [
  'src/components/book/speaking/use-speech-recognizer.ts',
  'src/components/book/speaking/use-shadowing-session.ts',
  'src/components/book/speaking/shadowing-pick-done.tsx',
  'src/components/book/speaking/shadowing-view.tsx',
  'src/components/book/speaking/use-say-it.ts',
  'src/components/book/speaking/say-it.tsx',
  'src/components/book/speaking/roleplay-view.tsx',
  'src/components/book/speaking/roleplay/roleplay-engine.ts',
  'src/components/book/speaking/roleplay/roleplay-engine.test.ts',
  'src/components/book/speaking/roleplay/use-roleplay-session.ts',
  'src/components/book/speaking/roleplay/roleplay-pick-role.tsx',
  'src/components/book/speaking/roleplay/roleplay-play-view.tsx',
];

const AI_FILES = [
  'src/components/book/ai/use-error-analysis.ts',
  'src/components/book/ai/error-analysis-panel.tsx',
  'src/components/book/ai/use-persona-chat.ts',
  'src/components/book/ai/persona-panel.tsx',
  'src/components/book/ai/use-story-maker.ts',
  'src/components/book/ai/story-panel.tsx',
  'src/components/book/ai/use-teacher-panel.ts',
  'src/components/book/ai/teacher-panel.tsx',
  'src/components/book/ai/free-chat.tsx',
];

test('Phase 3 architectural audit: all speaking and AI files are strictly <= 200 lines', () => {
  for (const relPath of [...SPEAKING_FILES, ...AI_FILES]) {
    const absPath = path.resolve(process.cwd(), relPath);
    assert.ok(fs.existsSync(absPath), `Expected file to exist: ${relPath}`);
    const lines = fs.readFileSync(absPath, 'utf8').split('\n').length;
    assert.ok(lines <= 200, `${relPath} has ${lines} lines, exceeding the 200-line ceiling`);
  }
});

test('Phase 3 unit test: buildSpans highlights vocabulary words with word boundaries', () => {
  const spans = buildSpans('The brave explorer found a brave dog.', ['brave', 'explorer']);
  const hits = spans.filter((s) => s.hit).map((s) => s.text.toLowerCase());
  assert.deepEqual(hits, ['brave', 'explorer', 'brave']);
});

test('Phase 3 unit test: isValidAnalysis validates AI error analysis payloads', () => {
  assert.equal(isValidAnalysis(null), false);
  assert.equal(isValidAnalysis({ summary: 'short' }), false);
  assert.equal(
    isValidAnalysis({
      pattern: 'Confusion between simple past and present perfect',
      summary: 'A sufficiently detailed Persian summary for the learner.',
      tip: 'Look for time markers like yesterday vs. since/for.',
      drill: [
        {
          text: 'I ___ him yesterday.',
          options: ['saw', 'have seen', 'see', 'seen'],
          answer: 0,
          explain: 'Yesterday requires simple past.',
        },
      ],
    }),
    true
  );
});

test('Phase 3 unit test: enLineOf extracts first line and PERSONAS contains 3 personas', () => {
  assert.equal(PERSONAS.length, 3);
  assert.equal(enLineOf('Hello there!\nسلام!'), 'Hello there!');
});

test('Phase 3 unit test: evalPronunciation, toneCls, and onceEnd behave deterministically', () => {
  const res = evalPronunciation('Hello world', 'Hello world');
  assert.equal(res.score, 100);
  assert.equal(res.tone, 'great');
  assert.ok(toneCls('great').includes('emerald'));

  let count = 0;
  const trigger = onceEnd(() => {
    count += 1;
  });
  trigger();
  trigger();
  assert.equal(count, 1);
});
