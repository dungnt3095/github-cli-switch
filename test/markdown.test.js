import assert from 'node:assert/strict';
import test from 'node:test';
import { applyMark, noteFileName } from '../src/lib/markdown.js';

test('bold wraps the selection and keeps it selected', () => {
  assert.deepEqual(applyMark('a word here', 2, 6, 'bold'), { text: 'a **word** here', start: 4, end: 8 });
});

test('task list prefixes every selected line', () => {
  assert.equal(applyMark('x\none\ntwo', 3, 9, 'task').text, 'x\n- [ ] one\n- [ ] two');
});

test('note file names drop characters the system rejects', () => {
  assert.equal(noteFileName('  ..Plan: a/b? '), 'Plan- a-b-.md');
  assert.equal(noteFileName('...'), '');
});
