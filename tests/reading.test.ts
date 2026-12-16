import { describe, expect, it } from 'vitest';
import { plainText, readingMinutes } from '../src/lib/reading.ts';
import { displayDate } from '../src/lib/i18n.ts';

describe('readingMinutes', () => {
  it('is at least one minute', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes('Hello there.')).toBe(1);
  });

  it('counts about 200 words a minute', () => {
    expect(readingMinutes(Array(1000).fill('word').join(' '))).toBe(5);
  });

  it('ignores markup, link targets and table pipes', () => {
    const md = '## Title\n\n| a | b |\n|---|---|\n| one | two |\n\n[read this](https://example.com/very/long/url) ![alt](/x.png)';
    // Title, a, b, one, two, read, this
    expect(readingMinutes(md)).toBe(1);
  });

  it('counts Hindi words', () => {
    expect(readingMinutes(Array(400).fill('दिमागी').join(' '))).toBe(2);
  });
});

describe('plainText', () => {
  it('drops inline Markdown but keeps the words', () => {
    expect(plainText('You see the word **BLUE**, in _red_ ink. See [the guide](/blog/x/) and `code`.')).toBe(
      'You see the word BLUE, in red ink. See the guide and code.',
    );
  });

  it('leaves snake_case and lone asterisks alone', () => {
    expect(plainText('file_name_here costs 5 * 3')).toBe('file_name_here costs 5 * 3');
  });
});

describe('displayDate', () => {
  it('formats in English and Hindi without shifting the day', () => {
    const d = new Date('2026-12-16T00:00:00Z');
    expect(displayDate(d, 'en')).toBe('16 December 2026');
    expect(displayDate(d, 'hi')).toBe('16 दिसंबर 2026');
  });
});
