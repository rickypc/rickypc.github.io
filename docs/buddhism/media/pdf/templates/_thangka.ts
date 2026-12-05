/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren } from 'react';
import { body, properCase } from '#buddhism/media/_common';
import type { Repeat } from '#buddhism/media/pdf/_strip';
import { oneLine } from '#root/src/data/common';

type Geometry = {
  delimiter: string;
  font: string;
  fontSizes: Typography;
  infix: string;
  lineHeight: number;
  phrase: LanguageProps;
};

type GeometryFactory = () => Partial<Geometry>;

type Language = {
  repeat: Repeat;
  title: string;
  typography?: {
    thangka?: Typography;
  };
};

type LanguageProps = PropsWithChildren<Language>;

type Languages = {
  default: {
    lang: string;
    sanskrit: LanguageProps;
    tibetan: LanguageProps;
    total: number;
    transliteration: LanguageProps;
  };
};

type Typography = {
  default: number;
  double: number;
  single: number;
};

export const BASE_GEOMETRY = Object.freeze({
  delimiter: ' ',
  font: 'NotoSans',
  fontSizes: { default: 10, double: 30, single: 52.5 },
  infix: '|',
  lineHeight: 0.85,
});

/**
 * Resolves the thangka font sizes for a language.
 * @param context - The language props carrying its typography overrides.
 * @returns The resolved font sizes.
 */
export const languageFontSizes = (context: LanguageProps): Typography =>
  context?.typography?.thangka || BASE_GEOMETRY.fontSizes;

/**
 * Resolves the merged geometry for a language.
 * @param lang - The language code selecting the geometry.
 * @param sanskrit - The Sanskrit language props.
 * @param tibetan - The Tibetan language props.
 * @param transliteration - The transliteration props, used as the fallback.
 * @returns The geometry for the language.
 */
export const languageGeometry = (
  lang: string,
  sanskrit: LanguageProps,
  tibetan: LanguageProps,
  transliteration: LanguageProps,
) => {
  const fallback: GeometryFactory = () => ({
    fontSizes: languageFontSizes(transliteration),
    phrase: transliteration,
  });
  const geometries = new Map<string, GeometryFactory>([
    [
      'bo-CN',
      () => ({
        delimiter: '་',
        font: 'Kokonor',
        fontSizes: languageFontSizes(tibetan),
        infix: '།',
        phrase: tibetan,
      }),
    ],
    [
      'sa-IN',
      () => ({
        font: 'NotoSerifDevanagari',
        fontSizes: languageFontSizes(sanskrit),
        infix: '।',
        phrase: sanskrit,
      }),
    ],
  ]);
  const geometry = (geometries.get(lang) || fallback)();
  return { ...BASE_GEOMETRY, ...geometry };
};

/**
 * Generates a pdfMake object for `thangka backside mantra`.
 * @param path - Multilingual file path.
 * @returns A pdfMake compatible object.
 */
export default async function thangka(path: string) {
  const {
    default: { lang = 'bo-CN', sanskrit, tibetan, transliteration },
  }: Languages = await import(path);
  const { delimiter, font, fontSizes, infix, lineHeight, phrase } = languageGeometry(
    lang,
    sanskrit,
    tibetan,
    transliteration,
  );
  const text = `${body(phrase as PropsWithChildren, infix)}${infix}`;
  // After text assignment.
  const style =
    // eslint-disable-next-line security/detect-non-literal-regexp
    text.replace(new RegExp(`[${delimiter}${infix}]`, 'g'), '').length / 2 >= 15
      ? 'double'
      : 'single';

  return {
    definition: {
      content: [
        { style: 'bija', text: 'ༀ' },
        { margin: [0, -15, 0, 0], style: 'prayer', text: 'ༀ་སརྦ་བི་དྱཱ་སྭཱ་ཧཱ། ༀ་སརྦ་བི་དྱཱ་སྭཱ་ཧཱ།' },
        { style: 'bija', text: 'ཨཱཿ' },
        { style: 'prayer', text: 'ཨ་ཨཱ། ཨི་ཨཱི། ཨུ་ཨཱུ། རྀ་རཱྀ། ལྀ་ལཱྀ། ཨེ་ཨཻ། ཨོ་ཨཽ། ཨཾ་ཨཿ ཀ་ཁ་ག་གྷ་ང།' },
        { fontSize: 21, text: 'ཙ་ཚ་ཛ་ཛྷ་ཉ། ཊ་ཋ་ཌ་ཌྷ་ཎ། ཏ་ཐ་ད་དྷ་ན། པ་ཕ་བ་བྷ་མ། ཡ་ར་ལ་ཝ། ཤ་ཥ་ས་ཧ་ཀྵ།' },
        { margin: [0, 30, 0, 0], style: 'bija', text: 'ཧཱུྃ' },
        { style: 'prayer', text: 'ༀ་བ་ཛྲཱ་ཡུ་ཥེ་སྭཱ་ཧཱ།' },
        { style, text },
        { style: 'bija', text: 'སྭཱ' },
        {
          style: 'prayer',
          text: 'ཡེ་དྷ་རྨཱ་ཧེ་ཏུ་པྲ་བྷ་བཱ་ཧེ་ཏུཾ་ཏེ་ཥཱཾ་ཏ་ཐཱ་ག་ཏ་ཨུ་བཱ་ཙ། ཏེ་ཥཱཾ་ཙ་ཡོ་ནི་རོ་དྷ་ཨེ་བཾ་བཱ་དཱི་མ་ཧཱ་ཤྲ་མ་ཎཿ།',
        },
        { style: 'bija', text: 'ཧཱ།' },
        { style: 'prayer', text: 'ཨོཾ་སུ་པྲ་ཏིཥྛ་བཛྲ་ཡེ་སྭཱ་ཧཱ།' },
      ],
      defaultStyle: {
        alignment: 'center',
        color: '#cc0000',
        font: 'Kokonor',
        fontSize: fontSizes.default,
        lineHeight,
      },
      info: {
        keywords: oneLine(`This document is about the
          ${transliteration?.title?.toLowerCase()} and its sacred role in
          traditional rituals where prayers are placed on the back of a paubhā
          or thangka to serve as relics in support of purification and the
          removal of obscuration while nurturing wisdom and compassion so that
          practitioners may advance toward Buddhahood`),
        subject: oneLine(`Placing prayers on the back of a paubhā or thangka
          helps purify defilement and obscuration, fosters wisdom and
          compassion, and supports the attainment of Buddhahood in this very
          lifetime`),
        title: `${properCase(transliteration?.title)} paubhā/thangka prayer`,
      },
      pageMargins: [7.5, 0, 7.5, 0],
      pageOrientation: 'portrait',
      pageSize: 'LETTER',
      styles: {
        bija: { fontSize: 52.5, margin: [0, 25, 0, 0] },
        double: { font, fontSize: fontSizes.double, margin: [0, 42.5, 0, 0] },
        prayer: { fontSize: 21, margin: [0, 5, 0, 0] },
        single: { font, fontSize: fontSizes.single, margin: [0, 25, 0, -10] },
      },
    },
  };
}
