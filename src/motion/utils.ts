export type MotionMode = 'full' | 'lite' | 'none';

/** full = desktop pointer; lite = small or touch screens (reveals only); none = reduced motion. */
export function motionMode(win: Pick<Window, 'matchMedia'> = window): MotionMode {
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  if (win.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return 'lite';
  return 'full';
}

/** Wraps every word in <span class="w"><span class="w-i">word</span></span> for masked reveals. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return [...el.querySelectorAll<HTMLElement>('.w-i')];
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.ELEMENT_NODE) { walk(child); continue; }
      if (child.nodeType !== Node.TEXT_NODE) continue;
      const frag = document.createDocumentFragment();
      for (const part of (child.textContent ?? '').split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const outer = document.createElement('span');
        outer.className = 'w';
        const inner = document.createElement('span');
        inner.className = 'w-i';
        inner.textContent = part;
        outer.append(inner);
        frag.append(outer);
        words.push(inner);
      }
      child.replaceWith(frag);
    }
  };
  walk(el);
  el.dataset.splitDone = '1';
  return words;
}

export const formatCount = (n: number): string => Math.round(n).toLocaleString('en-US');
