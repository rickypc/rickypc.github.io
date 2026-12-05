/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import { mock } from 'bun:test';
import type { PropsWithChildren, ReactElement } from 'react';

type MetadataProps = {
  code: string;
  title: string;
};

/**
 * Minimal mock \@docusaurus/theme-common/CodeBlockContextProvider component that renders children.
 * @param props - The component props.
 * @returns The \@docusaurus/theme-common/CodeBlockContextProvider component.
 */
export function CodeBlockContextProvider({ children }: PropsWithChildren): ReactElement {
  return <div data-testid="codeblock-context">{children}</div>;
}

export const createCodeBlockMetadata = mock((meta: MetadataProps) => ({
  code: meta.code,
  title: meta.title,
}));

/**
 * Minimal mock \@docusaurus/theme-common/useCodeWordWrap hook exposing an unattached ref.
 * @returns The code block ref holder, with no element attached.
 */
export const useCodeWordWrap = () => ({ codeBlockRef: { current: null } });
