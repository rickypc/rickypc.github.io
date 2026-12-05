/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren } from 'react';

type Commentary = { color?: string; style?: string; text: string };

type Commentaries = Array<Commentary | string> | string;

/**
 * Joins a phrase's children into newline-separated text with an infix between them.
 * @param phrase - The React phrase node whose children carry the text.
 * @param infix - The separator inserted between non-final children.
 * @returns The joined phrase text, one child per line.
 */
export const body = (phrase: PropsWithChildren, infix: string = '।') => {
  const group = Array.isArray(phrase.children) ? phrase.children : [phrase.children];
  const last = group.length - 1;
  return group
    .flatMap((words, index) => {
      const text = `${words?.props?.children ? words.props.children : words || ''}`;
      return `${text ? `${text}${index !== last ? infix : ''}` : ''}`;
    })
    .join('\n');
};

/**
 * Wraps commentary entries into an instruction block.
 * @param commentaries - The commentary text, or a list of commentary entries.
 * @returns A pdfMake object holding the instruction entries.
 */
export const instruction = (commentaries: Commentaries) => ({
  text: [
    ...(Array.isArray(commentaries) ? commentaries : [commentaries]).map((text) =>
      typeof text === 'string' ? { style: 'instruction', text } : text,
    ),
  ],
});

// After instruction assignment.
/**
 * Builds a section header from a title and its optional commentaries.
 * @param title - The section heading text.
 * @param commentaries - The optional commentary text, or a list of commentary entries.
 * @returns The header pdfMake object.
 */
export const header = (title: string, commentaries: Commentaries = '') =>
  commentaries?.length
    ? {
        style: 'section-set',
        text: [{ style: 'section', text: title }, instruction(commentaries)],
      }
    : { style: ['section', 'section-set'], text: title };

/**
 * Builds the main body rows for a phrase and its repetition count.
 * @param sanskrit - The Sanskrit phrase content.
 * @param transliteration - The transliterated phrase content.
 * @param repetition - How many times the phrase repeats.
 * @returns The phrase rows, with the repetition row when repeated.
 */
export const main = (sanskrit: Commentaries, transliteration: Commentaries, repetition = 0) => [
  { style: 'sanskrit', text: sanskrit },
  repetition
    ? {
        style: 'phrase-set',
        text: [
          { style: 'phrase', text: transliteration },
          { style: 'repetition', text: ` [${repetition}x]` },
        ],
      }
    : { style: ['phrase', 'phrase-set'], text: transliteration },
];

/**
 * Loads a phrase module and builds its header and main rows.
 * @param path - The phrase module path to import.
 * @param commentaries - The optional commentary text, or a list of commentary entries.
 * @param repetition - The repeat count, defaulting to the module value.
 * @param title - The title overriding the module title.
 * @returns The header and main rows for the phrase.
 */
export const phrase = async (
  path: string,
  commentaries: Commentaries = '',
  repetition = 0,
  title = '',
) => {
  const {
    default: { sanskrit, translation, transliteration },
  } = await import(path);
  return [
    header(
      title || `${transliteration.title}${translation?.title ? ` [${translation.title}]` : ''}`,
      commentaries,
    ),
    ...main(
      `${body(sanskrit)}॥`,
      `${body(transliteration)}॥`,
      repetition || transliteration.repetition,
    ),
  ];
};

/**
 * Loads a phrase module and splits it into two continued halves.
 * @param path - The phrase module path to import.
 * @param commentaries - The optional commentary text, or a list of commentary entries.
 * @param repetition - The repeat count, defaulting to the module value.
 * @param title - The title overriding the module title.
 * @returns Two row groups, the second one marked as continued.
 */
export const phrases = async (
  path: string,
  commentaries: Commentaries = '',
  repetition = 0,
  title = '',
) => {
  const {
    default: { sanskrit, translation, transliteration },
  } = await import(path);
  const translationTitle = translation?.title ? ` [${translation.title}]` : '';
  return [
    [
      header(title || `${transliteration.title}${translationTitle}`, commentaries),
      ...main(
        `${body({ children: sanskrit.children.slice(0, sanskrit.children.indexOf('')) })}।`,
        `${body({ children: transliteration.children.slice(0, transliteration.children.indexOf('')) })}।`,
      ),
    ],
    [
      header(title || `${transliteration.title}${translationTitle}`, ' (continued)'),
      ...main(
        `${body({ children: sanskrit.children.slice(sanskrit.children.indexOf('') + 1) })}॥`,
        `${body({ children: transliteration.children.slice(transliteration.children.indexOf('') + 1) })}॥`,
        repetition || transliteration.repetition,
      ),
    ],
  ];
};

/**
 * Converts a string to proper case: first uppercase, the rest lowercase.
 * @param value - The input text to transform.
 * @returns The properly cased string.
 */
export function properCase(value: string) {
  return `${value?.length ? value?.[0]?.toUpperCase() : ''}${value?.slice(1)?.toLowerCase()}`;
}
