/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren, ReactElement } from 'react';

/**
 * Minimal mock common/Heart component that renders children.
 * @param props - The component props.
 * @returns The common/Heart component.
 */
export default function Heart({ children, ...rest }: PropsWithChildren): ReactElement {
  return (
    <div data-testid="heart" {...rest}>
      {children}
    </div>
  );
}
