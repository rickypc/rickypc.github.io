/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren, ReactElement } from 'react';

/**
 * Minimal mock common/Reveal component that renders children.
 * @param props - The component props.
 * @returns The common/Reveal component.
 */
export default function Reveal({ children, ...rest }: PropsWithChildren): ReactElement {
  return (
    <div data-testid="reveal" {...rest}>
      {children}
    </div>
  );
}
