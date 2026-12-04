// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { formatCount, motionMode, splitWords } from './utils';

const fakeWin = (on: string[]) =>
  ({ matchMedia: (q: string) => ({ matches: on.some((s) => q.includes(s)) }) }) as unknown as Pick<Window, 'matchMedia'>;

describe('motionMode', () => {
  it('is none when the user prefers reduced motion', () => expect(motionMode(fakeWin(['prefers-reduced-motion']))).toBe('none'));
  it('is lite on small screens or touch', () => expect(motionMode(fakeWin(['max-width']))).toBe('lite'));
  it('is full otherwise', () => expect(motionMode(fakeWin([]))).toBe('full'));
});

describe('splitWords', () => {
  it('wraps each word and keeps text and nested elements intact', () => {
    const h = document.createElement('h1');
    h.innerHTML = 'Educore is <span class="grad-text">Holistic Experience</span>';
    expect(splitWords(h).map((w) => w.textContent)).toEqual(['Educore', 'is', 'Holistic', 'Experience']);
    expect(h.textContent).toBe('Educore is Holistic Experience');
    expect(h.querySelector('.grad-text .w > .w-i')?.textContent).toBe('Holistic');
  });
  it('is idempotent', () => {
    const h = document.createElement('h2');
    h.textContent = 'one two';
    splitWords(h);
    expect(splitWords(h)).toHaveLength(2);
    expect(h.querySelectorAll('.w')).toHaveLength(2);
  });
  it('keeps Arabic words whole so letters stay joined', () => {
    const h = document.createElement('h1');
    h.textContent = 'منصة إديوكور الشاملة';
    expect(splitWords(h).map((w) => w.textContent)).toEqual(['منصة', 'إديوكور', 'الشاملة']);
  });
});

describe('formatCount', () => {
  it('rounds and uses Western digits with separators', () => expect(formatCount(81336.6)).toBe('81,337'));
});
