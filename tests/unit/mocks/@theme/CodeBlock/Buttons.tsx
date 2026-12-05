/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PropsWithChildren, ReactElement } from 'react';

/**
 * Minimal mock \@theme/CodeBlock/Buttons component that renders children.
 * @param props - The component props.
 * @returns The \@theme/CodeBlock/Buttons component.
 */
export default function Buttons({ children }: PropsWithChildren): ReactElement {
  return <div data-testid="buttons">{children}</div>;
}
