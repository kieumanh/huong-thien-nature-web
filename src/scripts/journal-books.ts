import { booksCopy } from '../data/journal-books-copy';
import type { Language } from '../data/site';

const storageKey = 'htn:book-progress:v1';
type ChapterLink = [slug: string, href: string];
type ReadingPosition = { slug: string; section?: string };
type SavedBook = { completed: string[]; last: Partial<Record<Language, ReadingPosition>> };

function readShelf(): Record<string, SavedBook> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, SavedBook>;
    }
  } catch {
    // Reading remains available when storage is unavailable.
  }
  return {};
}

function savedBook(shelf: Record<string, SavedBook>, id: string): SavedBook {
  const data = shelf[id];
  return {
    completed: Array.isArray(data?.completed) ? data.completed : [],
    last: data?.last && typeof data.last === 'object' ? data.last : {},
  };
}

function updateBook(id: string, update: (progress: SavedBook) => void): boolean {
  const shelf = readShelf();
  const progress = savedBook(shelf, id);
  update(progress);
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...shelf, [id]: progress }));
    return true;
  } catch {
    return false;
  }
}

const hashFor = (section?: string) =>
  typeof section === 'string' && /^section-[1-9][0-9]*$/.test(section) ? '#' + section : '';

function followCurrentChapter(details: HTMLDetailsElement) {
  const chapter = details.querySelector('[aria-current="step"]')?.closest('li');
  const contents = details.querySelector<HTMLElement>('[data-book-contents]');
  if (!chapter || !contents) return;

  details.addEventListener('toggle', () => {
    if (!details.open) return;
    const top = contents.getBoundingClientRect().top;
    const bottom = top + contents.clientHeight;
    const row = chapter.getBoundingClientRect();
    if (row.top < top || row.bottom > bottom) {
      contents.scrollTop += row.top - top - 4;
    }
  });
}

function initBook(root: HTMLElement) {
  const { bookView: id, bookLanguage, bookReader: readingSlug, bookAlternate } = root.dataset;
  if (!id || (bookLanguage !== 'vi' && bookLanguage !== 'en')) return;
  const lang = bookLanguage;
  const bookId = id;
  const t = booksCopy[lang];
  const order: ChapterLink[] = JSON.parse(root.dataset.bookOrder ?? '[]');
  if (order.length === 0) return;
  const validSlugs = new Set(order.map(([slug]) => slug));

  if (readingSlug) {
    if (new URLSearchParams(location.search).get('book') !== id) return;
    root.setAttribute('data-book-active', '');
    const main = root.closest('main');
    main?.querySelectorAll<HTMLElement>('[data-journal-only]').forEach(el => { el.hidden = true; });
    root.querySelectorAll<HTMLElement>('[data-book-only]').forEach(el => { el.hidden = false; });
    const details = root.querySelector<HTMLDetailsElement>('[data-book-details]');
    if (details) {
      followCurrentChapter(details);
      details.open = matchMedia('(min-width: 64rem)').matches;
    }
    const translatedLink = document.querySelector<HTMLAnchorElement>('.topbar a[hreflang="' + (lang === 'vi' ? 'en' : 'vi') + '"]');
    if (translatedLink && bookAlternate) translatedLink.href = bookAlternate;
  }

  const mark = root.querySelector<HTMLButtonElement>('[data-book-mark]');
  const controls = root.querySelector('[data-book-controls]');
  const currentState = controls?.querySelector('[data-book-current-state]');
  const notice = root.querySelector<HTMLElement>('[data-book-status]');
  const resume = root.querySelector<HTMLAnchorElement>('[data-book-resume]');
  const label = resume?.querySelector<HTMLElement>('[data-book-resume-label]');

  function render() {
    const saved = savedBook(readShelf(), bookId);
    const complete = new Set(saved.completed.filter(slug => validSlugs.has(slug)));
    const last = saved.last[lang];
    const current = readingSlug ?? last?.slug;
    const count = complete.size + '/' + order.length;
    root.querySelectorAll<HTMLElement>('[data-book-progress-panel]').forEach(el => { el.hidden = false; });
    root.querySelectorAll<HTMLProgressElement>('[data-book-progress]').forEach(el => { el.value = complete.size; });
    root.querySelectorAll<HTMLElement>('[data-book-count]').forEach(el => { el.textContent = count; });

    root.querySelectorAll<HTMLElement>('[data-book-chapter]').forEach(row => {
      const slug = row.dataset.bookChapter ?? '';
      const state = complete.has(slug) ? 'read' : slug === current ? 'reading' : 'unread';
      row.dataset.chapterState = state;
      const status = row.querySelector<HTMLElement>('[data-book-chapter-status]');
      if (status) {
        status.textContent = t[state];
        status.hidden = false;
      }
    });

    if (mark && readingSlug) {
      const done = complete.has(readingSlug);
      controls?.toggleAttribute('data-chapter-read', done);
      if (currentState) currentState.textContent = done ? t.read : t.notMarked;
      mark.classList.toggle('button--tonal', done);
      mark.textContent = done ? t.unmark : t.mark;
    }

    if (resume && label) {
      const lastIndex = order.findIndex(([slug]) => slug === last?.slug);
      const started = lastIndex >= 0 || complete.size > 0;
      const finished = complete.size === order.length;
      const target = order.slice(Math.max(0, lastIndex)).find(([slug]) => !complete.has(slug))
        ?? order.find(([slug]) => !complete.has(slug))
        ?? order[0];
      resume.href = target[1] + (target[0] === last?.slug && !finished ? hashFor(last.section) : '');
      label.textContent = finished ? t.reread : started ? t.resume : t.start;
      if (resume.hasAttribute('data-book-resume-when-started')) resume.hidden = !started;
    }
  }

  render();
  window.addEventListener('pageshow', render);
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) render();
  });
  if (!readingSlug) return;

  const activeSlug = readingSlug;
  const sections = [...root.querySelectorAll<HTMLElement>('.article-body section[id^="section-"]')].reverse();
  const firstSection = sections.at(-1);
  const last = savedBook(readShelf(), id).last[lang];
  let savedSection = last?.slug === readingSlug ? last.section : undefined;
  let savedChapter = last?.slug === readingSlug;
  const initialAnchor = sections.find(section => '#' + section.id === location.hash);

  function rememberPosition() {
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const scrollMargin = firstSection ? parseFloat(getComputedStyle(firstSection).scrollMarginTop) || 0 : 0;
    // The section anchor leaves room for the sticky header and contents on short screens.
    const top = Math.max(scrollPadding + scrollMargin + 2, Math.min(window.innerHeight * .3, 180));
    const section = sections.find(element => element.getBoundingClientRect().top <= top)?.id;
    if (savedChapter && section === savedSection) return;
    const stored = updateBook(bookId, progress => {
      progress.last[lang] = { slug: activeSlug, section };
    });
    if (stored) {
      savedSection = section;
      savedChapter = true;
    }
  }

  requestAnimationFrame(() => {
    // Unhiding the sticky table of contents can move the target fragment.
    initialAnchor?.scrollIntoView({ behavior: 'instant' });
    rememberPosition();
  });

  let timer = 0;
  window.addEventListener('scroll', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(rememberPosition, 160);
  }, { passive: true });
  window.addEventListener('pagehide', () => {
    window.clearTimeout(timer);
    rememberPosition();
  });

  mark?.addEventListener('click', () => {
    let done = false;
    const stored = updateBook(id, progress => {
      const completed = new Set(progress.completed);
      done = !completed.delete(readingSlug);
      if (done) completed.add(readingSlug);
      progress.completed = [...completed];
    });
    render();
    if (notice) {
      notice.classList.toggle('sr-only', stored);
      notice.textContent = stored ? done ? t.saved : t.unmarked : t.storageError;
    }
  });
}

document.querySelectorAll<HTMLElement>('[data-book-view]').forEach(initBook);
