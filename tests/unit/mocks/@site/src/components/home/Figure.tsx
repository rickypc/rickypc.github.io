/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren, ReactElement } from 'react';

/**
 * Minimal mock home/Figure component that renders children.
 * @param props - The component props.
 * @returns The home/Figure component.
 */
export default function HomeFigure({ children, ...rest }: PropsWithChildren): ReactElement {
  return (
    <div data-testid="figure" {...rest}>
      {children}
    </div>
  );
}
