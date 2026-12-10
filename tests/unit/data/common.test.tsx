/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock } from 'bun:test';
import {
  a11y,
  articleDatesFor,
  articleUrl,
  blogPostingNode,
  breadcrumbListNode,
  chunkToWords,
  clsx,
  collectionPageNode,
  faqEntries,
  faqPageNode,
  fetchAsJson,
  fileName,
  graphFor,
  humanizeYears,
  key,
  normalizeRoute,
  numberToWords,
  oneLine,
  PERSON_NODE,
  profilePageNode,
  reviewNode,
  tail,
  textContent,
} from '@site/src/data/common';

const articleFacts = {
  dateModified: '2026-10-01T00:00:00.000Z',
  datePublished: '2025-06-01T00:00:00.000Z',
  description: 'Article description',
  keywords: ['buddhism', 'karma'],
  title: 'Why We Are Born: Karma, Rebirth, and the Mind',
  url: 'https://ricky.one/docs/buddhism/foundations-core-view/why-we-are-born/',
};
const defaultKeywords =
  'ricky huang,richard huang,full stack developer,professional software engineer,engineering leader,value proposition,technical innovation,technology foundation,business strategy,business objective,software engineering,innovator,smart creative,secure product,high quality,master degree';
const facts = { description: 'CustomDesc', keywords: ['x', 'y', 'z'], title: 'MyTitle' };
const personRef = { '@id': 'https://ricky.one#Person' };

describe('data.common.a11y()', () => {
  test('returns aria-label and title props, merging additional attributes', () => {
    const result = a11y('Label', { id: 'elem', role: 'img' });
    expect(result).toEqual({
      'aria-label': 'Label',
      id: 'elem',
      role: 'img',
      title: 'Label',
    } as typeof result);
  });

  test('works without the second argument', () => {
    const result = a11y('OnlyLabel');
    expect(result).toEqual({
      'aria-label': 'OnlyLabel',
      title: 'OnlyLabel',
    });
  });
});

describe('data.common.articleDatesFor()', () => {
  const dates = { '/resume/': { dateModified: 'modified', datePublished: 'published' } };

  test('matches the exact permalink', () => {
    expect(articleDatesFor(dates, '/resume/')).toEqual({
      dateModified: 'modified',
      datePublished: 'published',
    });
  });

  test('matches across trailing slashes', () => {
    expect(articleDatesFor(dates, '/resume')).toEqual({
      dateModified: 'modified',
      datePublished: 'published',
    });
    expect(articleDatesFor({ '/resume': dates['/resume/'] }, '/resume/')).toEqual({
      dateModified: 'modified',
      datePublished: 'published',
    });
  });

  test('returns undefined without a match', () => {
    expect(articleDatesFor(dates, '/about/')).toBeUndefined();
    expect(articleDatesFor(undefined, '/resume/')).toBeUndefined();
  });
});

describe('data.common.articleUrl()', () => {
  test.each([
    ['https://ricky.one', '/resume/', 'https://ricky.one/resume/'],
    ['https://ricky.one', '/resume', 'https://ricky.one/resume/'],
  ])('articleUrl(%s, %s) -> %s', (siteUrl, permalink, expected) => {
    expect(articleUrl(siteUrl, permalink)).toBe(expected);
  });
});

// biome-ignore lint/security/noSecrets: -
describe('data.common.chunkToWords()', () => {
  test.each([
    // 1-19 (below20 cases).
    [1, 'one'],
    [7, 'seven'],
    [10, 'ten'],
    [13, 'thirteen'],
    [19, 'nineteen'],

    // 20-99 (tens only).
    [20, 'twenty'],
    [30, 'thirty'],
    [40, 'forty'],
    [90, 'ninety'],

    // 21-99 (tens + hyphen + ones).
    [21, 'twenty-one'],
    [34, 'thirty-four'],
    [58, 'fifty-eight'],
    [99, 'ninety-nine'],

    // 100-999 (hundreds only).
    [100, 'one hundred'],
    [300, 'three hundred'],
    [900, 'nine hundred'],

    // 101-199 (hundreds + space + ones).
    [101, 'one hundred one'],
    [115, 'one hundred fifteen'],

    // 120-199 (hundreds + space + tens).
    [120, 'one hundred twenty'],
    [180, 'one hundred eighty'],

    // 121-999 (hundreds + space + tens + hyphen + ones).
    [121, 'one hundred twenty-one'],
    [342, 'three hundred forty-two'],
    [519, 'five hundred nineteen'],
    [987, 'nine hundred eighty-seven'],
    // biome-ignore lint/security/noSecrets: -
  ])('chunkToWords(%i) -> %s', (input, expected) => {
    expect(chunkToWords(input)).toBe(expected);
  });
});

describe('data.common.clsx()', () => {
  test('concatenates valid string class names', () => {
    expect(clsx('a', 'b', 'c')).toBe('a b c');
  });

  test('ignores falsey and non-string values', () => {
    expect(clsx('foo', null, undefined, 0, '', 'bar')).toBe('foo bar');
  });
});

describe('data.common.faqEntries()', () => {
  test('serializes non-empty Q/A ReactNodes into Question entities', () => {
    const entries = faqEntries({
      items: [{ answer: <>Forty-two</>, question: <>Meaning of life?</> }],
      slug: 'about',
    });
    expect(entries).toEqual([
      {
        '@id': 'https://ricky.one/about#faq-1',
        '@type': 'Question',
        acceptedAnswer: {
          '@id': 'https://ricky.one/about#faq-1-answer',
          '@type': 'Answer',
          inLanguage: 'en-US',
          text: 'Forty-two',
        },
        inLanguage: 'en-US',
        name: 'Meaning of life?',
      },
    ]);
  });

  test('extracts text from nested React elements', () => {
    const entries = faqEntries({
      items: [
        {
          answer: (
            <span>
              Deep
              <strong>answer</strong>
            </span>
          ),
          question: (
            <span>
              Nested
              <em>question</em>
            </span>
          ),
        },
      ],
      slug: 'about',
    });
    expect(entries[0].name).toBe('Nested question');
    expect(entries[0].acceptedAnswer.text).toBe('Deep answer');
  });

  test('collapses internal whitespace and trims', () => {
    const entries = faqEntries({
      items: [{ answer: '  spaced   out  ', question: '  what   now  ' }],
      slug: 'about',
    });
    expect(entries[0].name).toBe('what now');
    expect(entries[0].acceptedAnswer.text).toBe('spaced out');
  });

  test('drops entries whose question or answer is empty', () => {
    const entries = faqEntries({
      items: [
        { answer: '', question: 'Q1' },
        { answer: 'A2', question: '' },
        { answer: 'A3', question: 'Q3' },
      ],
      slug: 'about',
    });
    expect(entries).toHaveLength(1);
    expect(entries[0].name).toBe('Q3');
  });

  test('returns empty array when no entry survives filtering', () => {
    expect(faqEntries({ items: [{ answer: '', question: '' }], slug: 'about' })).toEqual([]);
  });
});

// biome-ignore lint/security/noSecrets: -
describe('data.common.fetchAsJson()', () => {
  test('returns parsed JSON when fetch resolves with valid JSON', async () => {
    const data = { array: [1, 2, 3], ok: true };
    const mockFetch = { json: mock().mockResolvedValue(data) };
    global.fetch = mock().mockResolvedValue(mockFetch) as unknown as typeof fetch;

    const result = await fetchAsJson('https://example.com/api', { method: 'GET' });

    expect(global.fetch).toHaveBeenCalledWith('https://example.com/api', { method: 'GET' });
    expect(mockFetch.json).toHaveBeenCalled();
    expect(result).toEqual(data);
  });

  test('returns empty object when response.json throws (non-JSON body)', async () => {
    const mockFetch = { json: mock().mockRejectedValue(new Error('invalid json')) };
    global.fetch = mock().mockResolvedValue(mockFetch) as unknown as typeof fetch;

    const result = await fetchAsJson('/no-json');

    expect(global.fetch).toHaveBeenCalledWith('/no-json');
    expect(mockFetch.json).toHaveBeenCalled();
    expect(result).toEqual({});
  });

  test('propagates fetch rejection error (fetch throws)', async () => {
    global.fetch = mock().mockRejectedValue(
      new Error('network failure'),
    ) as unknown as typeof fetch;

    const failure = (await fetchAsJson('/bad').catch((reason: unknown) => reason)) as Error;

    expect(failure).toBeInstanceOf(Error);
    expect(failure.message).toBe('network failure');
    expect(global.fetch).toHaveBeenCalledWith('/bad');
  });
});

describe('data.common.fileName()', () => {
  test('derives base name from path, hyphenating underscores and removing extensions', () => {
    expect(fileName('/path/to_file.txt')).toBe('to-file');
    expect(fileName('folder/name.ext', '')).toBe('name');
  });

  test('appends valid template suffixes when provided', () => {
    expect(fileName('dir/name', 'condensed')).toBe('name-condensed');
    expect(fileName('dir/name', 'thangka')).toBe('name-thangka');
    expect(fileName('dir/name', 'wheel')).toBe('name-wheel');
  });

  test('ignores unknown template values', () => {
    expect(fileName('dir/name', 'unknown')).toBe('name');
  });

  test('removes leading hyphens after replacement', () => {
    expect(fileName('_hello_world', 'condensed')).toBe('hello-world-condensed');
  });
});

describe('data.common.graph article node', () => {
  test('blogPostingNode emits the article node with every legacy field', () => {
    const node = blogPostingNode(articleFacts);
    expect(node).toEqual({
      '@id': 'https://ricky.one/docs/buddhism/foundations-core-view/why-we-are-born/#article',
      '@type': 'BlogPosting',
      author: personRef,
      dateModified: '2026-10-01T00:00:00.000Z',
      datePublished: '2025-06-01T00:00:00.000Z',
      description: 'Article description',
      headline: 'Why We Are Born: Karma, Rebirth, and the Mind',
      image: 'https://ricky.one/img/self.png',
      inLanguage: 'en-US',
      keywords: 'buddhism,karma',
      mainEntityOfPage: {
        '@id': 'https://ricky.one/docs/buddhism/foundations-core-view/why-we-are-born/',
        '@type': 'WebPage',
      },
      name: 'Why We Are Born: Karma, Rebirth, and the Mind',
      publisher: personRef,
      url: 'https://ricky.one/docs/buddhism/foundations-core-view/why-we-are-born/',
    });
    expect(Object.hasOwn(node, 'mainEntity')).toBe(false);
  });

  test('blogPostingNode applies the legacy defaults and omits dates for omitted facts', () => {
    expect(blogPostingNode()).toEqual({
      '@id': 'https://ricky.one#article',
      '@type': 'BlogPosting',
      author: personRef,
      dateModified: undefined,
      datePublished: undefined,
      description: 'Engineering Leader, Full Stack Developer, Smart Creative, Innovator',
      headline: 'Engineering Leader, Full Stack Developer, Smart Creative, Innovator',
      image: 'https://ricky.one/img/self.png',
      inLanguage: 'en-US',
      keywords: defaultKeywords,
      mainEntityOfPage: { '@id': 'https://ricky.one', '@type': 'WebPage' },
      name: 'Engineering Leader, Full Stack Developer, Smart Creative, Innovator',
      publisher: personRef,
      url: 'https://ricky.one',
    });
  });
});

describe('data.common.graph breadcrumb node', () => {
  test('mirrors the theme BreadcrumbList shape, dropping link-less items', () => {
    expect(
      breadcrumbListNode(
        [
          { href: '/docs/category/buddhism', label: 'Buddhism' },
          { label: 'Current Doc' },
          { href: '/docs/buddhism/x/y/', label: 'Y' },
        ],
        'https://ricky.one',
      ),
    ).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          item: 'https://ricky.one/docs/category/buddhism',
          name: 'Buddhism',
          position: 1,
        },
        {
          '@type': 'ListItem',
          item: 'https://ricky.one/docs/buddhism/x/y/',
          name: 'Y',
          position: 2,
        },
      ],
    });
  });

  test('emits an empty list when every item lacks a link', () => {
    expect(breadcrumbListNode([{ label: 'A' }, { label: 'B' }], 'https://ricky.one')).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [],
    });
  });
});

describe('data.common.graph faq node', () => {
  test('faqPageNode emits the FAQPage node with Question entities', () => {
    const node = faqPageNode({ items: [{ answer: 'A', question: 'Q' }], slug: 'about' });
    expect(node).toEqual({
      '@id': 'https://ricky.one/about#faq',
      '@type': 'FAQPage',
      inLanguage: 'en-US',
      mainEntity: [
        {
          '@id': 'https://ricky.one/about#faq-1',
          '@type': 'Question',
          acceptedAnswer: {
            '@id': 'https://ricky.one/about#faq-1-answer',
            '@type': 'Answer',
            inLanguage: 'en-US',
            text: 'A',
          },
          inLanguage: 'en-US',
          name: 'Q',
        },
      ],
      url: 'https://ricky.one/about',
    });
    expect(Object.hasOwn(node, '@context')).toBe(false);
    expect(faqPageNode({ items: [{ answer: 'A', question: 'Q' }], slug: '' })['@id']).toBe(
      'https://ricky.one/#faq',
    );
    expect(
      faqPageNode({ items: [{ answer: '', question: '' }], slug: 'resume' }).mainEntity,
    ).toEqual([]);
  });
});

describe('data.common.graph page nodes', () => {
  test('profilePageNode emits the ProfilePage node with the person referenced by @id', () => {
    const node = profilePageNode(facts);
    expect(node).toEqual({
      '@type': 'ProfilePage',
      description: 'CustomDesc',
      headline: 'Ricky Huang Leadership, Full Stack Development, Innovation, and Characteristic',
      keywords: 'x,y,z',
      mainEntity: personRef,
      name: 'MyTitle',
      url: 'https://ricky.one',
    });
    expect(Object.hasOwn(node, '@context')).toBe(false);
  });

  test('profilePageNode applies the legacy defaults for omitted facts', () => {
    expect(profilePageNode()).toEqual({
      '@type': 'ProfilePage',
      description: 'Engineering Leader, Full Stack Developer, Smart Creative, Innovator',
      headline: 'Ricky Huang Leadership, Full Stack Development, Innovation, and Characteristic',
      keywords: defaultKeywords,
      mainEntity: personRef,
      name: 'Engineering Leader, Full Stack Developer, Smart Creative, Innovator',
      url: 'https://ricky.one',
    });
  });

  test('collectionPageNode emits the CollectionPage node without article-only fields', () => {
    const node = collectionPageNode(facts);
    expect(node).toEqual({
      '@type': 'CollectionPage',
      description: 'CustomDesc',
      headline: 'Ricky Huang Leadership, Full Stack Development, Innovation, and Characteristic',
      keywords: 'x,y,z',
      mainEntity: personRef,
      name: 'MyTitle',
      url: 'https://ricky.one',
    });
    expect(Object.hasOwn(node, 'author')).toBe(false);
    expect(Object.hasOwn(node, 'reviewRating')).toBe(false);
    expect(Object.hasOwn(node, 'image')).toBe(false);
    expect(Object.hasOwn(node, 'inLanguage')).toBe(false);
    expect(Object.hasOwn(node, 'mainEntityOfPage')).toBe(false);
    expect(Object.hasOwn(node, 'datePublished')).toBe(false);
  });

  test('reviewNode references the person for author and mainEntity and keeps the rating', () => {
    expect(reviewNode(facts)).toEqual({
      '@type': 'Review',
      author: personRef,
      description: 'CustomDesc',
      headline: 'Ricky Huang Leadership, Full Stack Development, Innovation, and Characteristic',
      keywords: 'x,y,z',
      mainEntity: personRef,
      name: 'MyTitle',
      reviewRating: { '@type': 'Rating', bestRating: 5, ratingValue: 5 },
      url: 'https://ricky.one',
    });
  });
});

describe('data.common.graphFor()', () => {
  test('wraps nodes in one @context graph document', () => {
    const parsed = JSON.parse(graphFor([profilePageNode(facts), PERSON_NODE]));
    expect(parsed['@context']).toBe('https://schema.org/');
    expect(parsed['@graph']).toHaveLength(2);
    expect(parsed['@graph'][0]).toEqual(profilePageNode(facts));
    expect(parsed['@graph'][1]).toEqual(PERSON_NODE);
  });

  test('author, publisher, and mainEntity all resolve to the same Person @id', () => {
    const article = blogPostingNode(articleFacts);
    const page = profilePageNode(facts);
    const review = reviewNode(facts);
    const ids = [
      article.author['@id'],
      article.publisher['@id'],
      page.mainEntity['@id'],
      review.author['@id'],
      review.mainEntity['@id'],
    ];
    expect(new Set(ids)).toEqual(new Set([PERSON_NODE['@id']]));
  });
});

describe('data.common.humanizeYears()', () => {
  test.each([
    // Decades format.
    [10, 'decades', 'one decades'],
    [20, 'decades', 'two decades'],
    [25, 'decades', 'more than two decades'],
    [37, 'decades', 'more than three decades'],
    [99, 'decades', 'more than nine decades'],

    // Over format.
    [5, 'over', '5 years'],
    [11, 'over', 'over 10 years'],
    [29, 'over', 'over 20 years'],
    [30, 'over', '30 years'],

    // Plus format.
    [4, 'plus', '4 years'],
    [12, 'plus', '10+ years'],
    [27, 'plus', '20+ years'],
    [40, 'plus', '40 years'],

    // Default: exact format.
    [1, 'exact', '1 year'],
    [2, 'exact', '2 years'],
    [9, 'exact', '9 years'],
    [10, 'exact', '10 years'],
    [21, 'exact', '21 years'],

    // Default fallback when format is unknown.
    [3, undefined, '3 years'],
    [1, 'unknown', '1 year'],
  ])('humanizeYears(%i, %s) -> %s', (num, format, expected) => {
    expect(humanizeYears(num, format)).toBe(expected);
  });
});

describe('data.common.key()', () => {
  test('lowercases and hyphenates spaces, strips file extensions', () => {
    expect(key('Hello World')).toBe('hello-world');
    expect(key('File.Name.TXT')).toBe('file.name');
  });

  test('applies default prefix and suffix separators', () => {
    expect(key('Value', 'pre')).toBe('pre-value');
    expect(key('Value', '', '-', 'end')).toBe('valueend');
  });

  test('respects custom prefix and suffix separators', () => {
    expect(key('Test Me', 'P', '_', 'S', '_')).toBe('P_test-me_S');
  });

  test('handles empty prefix or suffix correctly', () => {
    expect(key('Solo', '', '', 'end', '_')).toBe('solo_end');
  });

  test('normalizes diacritics correctly', () => {
    expect(key('Pāli')).toBe('pali');
    expect(key('Siddhaṃ')).toBe('siddham');
    expect(key('Ānāpānasati')).toBe('anapanasati');
  });

  test('normalizes diacritics before prefix/suffix logic', () => {
    expect(key('Siddhaṃ', 'pre')).toBe('pre-siddham');
    expect(key('Pāli', '', '', 'end', '_')).toBe('pali_end');
  });

  test('normalizes diacritics before whitespace and extension stripping', () => {
    expect(key('Ānāpāna Sati')).toBe('anapana-sati');
    expect(key('Nibbāna.txt')).toBe('nibbana');
  });

  test('returns only the prefix and suffix for non-string input', () => {
    expect(key(null, 'pre', '-', 'end')).toBe('pre-end');
  });
});

// biome-ignore lint/security/noSecrets: the describe title string trips the noSecrets heuristic
describe('data.common.normalizeRoute()', () => {
  test('strips a trailing slash so a route universe key matches its shorthand', () => {
    expect(normalizeRoute('/about/')).toBe('/about');
  });

  test('keeps a route without a trailing slash unchanged', () => {
    expect(normalizeRoute('/about')).toBe('/about');
  });

  test('normalizes the home route to an empty string', () => {
    expect(normalizeRoute('/')).toBe('');
  });

  test.each([undefined, null, 42, {}])('returns undefined for non-string input (%p)', (input) => {
    expect(normalizeRoute(input)).toBeUndefined();
  });
});

describe('data.common.numberToWords()', () => {
  test.each([
    // Zero.
    [0, 'zero'],

    // 1-999 (single chunk, relies on chunkToWords correctness).
    [1, 'one'],
    [19, 'nineteen'],
    [105, 'one hundred five'],
    [999, 'nine hundred ninety-nine'],

    // Thousands.
    [1000, 'one thousand'],
    [1001, 'one thousand one'],
    [1234, 'one thousand two hundred thirty-four'],
    [900000, 'nine hundred thousand'],

    // Millions.
    [1_000_000, 'one million'],
    [1_000_001, 'one million one'],
    [1_234_567, 'one million two hundred thirty-four thousand five hundred sixty-seven'],

    // Billions.
    [1_000_000_000, 'one billion'],
    [1_000_000_001, 'one billion one'],
    [
      2_147_483_647,
      'two billion one hundred forty-seven million four hundred eighty-three thousand six hundred forty-seven',
    ],

    // Mixed multi-chunk with zeros in the middle.
    [1_000_020, 'one million twenty'],
    [1_005_000, 'one million five thousand'],
    [10_000_010, 'ten million ten'],

    // Large but within safe integer range.
    [
      999_999_999_999,
      'nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine',
    ],
    // biome-ignore lint/security/noSecrets: -
  ])('numberToWords(%i) -> %s', (input, expected) => {
    expect(numberToWords(input)).toBe(expected);
  });
});

describe('data.common.oneLine()', () => {
  test.each([
    {
      expected: ' hello world ',
      input: `
      hello
        world
    `,
      name: 'removes newlines and indentation',
    },
    {
      expected: 'hello world',
      input: 'hello world',
      name: 'handles strings with no newlines',
    },
    {
      expected: '',
      input: '',
      name: 'handles empty string',
    },
    {
      expected: 'hello world',
      input: 'hello\n\n\nworld',
      name: 'handles multiple consecutive newlines',
    },
    {
      expected: 'hello   world',
      input: 'hello   world',
      name: 'preserves internal spaces',
    },
  ])('$name', ({ input, expected }) => {
    expect(oneLine(input)).toBe(expected);
  });
});

describe('data.common.tail()', () => {
  test('returns substring after the last occurrence of keyword', () => {
    expect(tail('/a/b/c', '/')).toBe('c');
    expect(tail('one#two#three', '#')).toBe('three');
  });

  test('returns the full string if keyword not found', () => {
    expect(tail('abcdef', '?')).toBe('abcdef');
  });

  test('returns empty string when path is undefined or null', () => {
    expect(tail(undefined as any, '/')).toBe('');
    expect(tail(null as any, '/')).toBe('');
  });

  test('returns the entire path when keyword is at index 0', () => {
    expect(tail('/hello', '/')).toBe('/hello');
    expect(tail('abc', 'a')).toBe('abc');
  });
});

describe('data.common.textContent()', () => {
  test('returns empty string for null/undefined/boolean', () => {
    expect(textContent(null)).toBe('');
    expect(textContent(undefined)).toBe('');
    expect(textContent(false)).toBe('');
    expect(textContent(true)).toBe('');
  });

  test('returns string for primitive text nodes', () => {
    expect(textContent('hello')).toBe('hello');
    expect(textContent(123)).toBe('123');
  });

  test('extracts text from a simple React element', () => {
    const node = <span>Hello</span>;
    expect(textContent(node)).toBe('Hello');
  });

  test('extracts text from nested React elements', () => {
    const node = (
      <div>
        Hello
        <span>world</span>
      </div>
    );
    expect(textContent(node)).toBe('Hello world');
  });

  test('extracts text from deeply nested structures', () => {
    const node = (
      <>
        Hello
        <span>world</span>
        huh?
        <div>
          <span>can</span>
          <p>confused</p>
          <ul>
            <li>people</li>
          </ul>
        </div>
      </>
    );
    expect(textContent(node)).toBe('Hello world huh? can confused people');
  });

  test('extracts text from arrays of nodes', () => {
    const node = ['one', <span key="a">two</span>, 'three'];
    expect(textContent(node)).toBe('one two three');
  });

  test('ignores non-text nodes gracefully', () => {
    const node = (
      <div>
        {null}
        {false}
        <span>ok</span>
        {undefined}
      </div>
    );
    expect(textContent(node)).toBe('ok');
  });

  test('handles fragments correctly', () => {
    const node = (
      <>
        A<span>B</span>C
      </>
    );
    expect(textContent(node)).toBe('A B C');
  });
});
