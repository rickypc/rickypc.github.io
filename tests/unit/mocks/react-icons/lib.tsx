/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { IconBaseProps } from 'react-icons';

type GenIconConfig = {
  tag?: string;
};

/**
 * Minimal mock react-icons/lib GenIcon factory returning a serializable SVG component.
 * @param config - The icon configuration, including its optional tag.
 * @returns The generated icon component.
 */
export const GenIcon = (config: GenIconConfig) => {
  // biome-ignore lint/correctness/noComponentHookFactories: needs nested invocation contract.
  return function GenIcon(props: IconBaseProps) {
    return (
      <svg
        data-config={JSON.stringify(config)}
        data-props={JSON.stringify(props)}
        data-testid={`icon-${config.tag}`}
        {...props}
      />
    );
  };
};
