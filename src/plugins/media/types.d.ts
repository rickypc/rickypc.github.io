/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

declare module '@docusaurus/responsive-loader/sharp' {
  const content: any;
  export default content;
}

declare module 'piper-phonemize-node' {
  /**
   * Phonemize text into per-sentence phoneme codepoints with espeak-ng.
   * @param text - Text to phonemize.
   * @param voice - The espeak-ng voice name, such as en-us.
   * @returns Phoneme codepoints per sentence, or null on failure.
   */
  export function phonemize(text: string, voice: string): number[][] | null;
}
