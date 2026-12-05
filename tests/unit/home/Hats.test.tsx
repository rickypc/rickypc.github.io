/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import Hats from '@site/src/components/home/Hats';
import { usePrint } from '@site/src/hooks/observer';
import { fireEvent, render, within } from '@testing-library/react';

const usePrintMock = usePrint as Mocked<typeof usePrint>;

describe('home.Hats', () => {
  test('renders all hats with proper structure and content', () => {
    usePrintMock.mockReturnValue([false]);
    const { container } = render(<Hats />);
    const expecteds = [
      {
        description: /^I lead engineering teams/,
        heading: /^Engineering Leader/,
      },
      {
        description: /^My job is to bridge front-end and back-end/,
        heading: /^Full Stack Developer/,
      },
      {
        description: /^Well-tested solutions come from combining/,
        heading: /^Smart Creative/,
      },
      {
        description: /^With over 30 years/,
        heading: /^Innovator/,
      },
    ];

    // eslint-disable-next-line testing-library/no-node-access
    const root = container.firstChild;
    expect(root).toBeInstanceOf(HTMLElement);
    expect((root as Element).tagName).toBe('DIV');
    // eslint-disable-next-line testing-library/no-node-access
    expect((root as Element).childElementCount).toBe(4);

    // eslint-disable-next-line testing-library/no-node-access
    const articles = (root as Element).querySelectorAll('article');
    expect(articles).toHaveLength(4);

    for (let i = 0, j = articles.length; i < j; i += 1) {
      const article = articles[i as number];
      const expected = expecteds[i as number];

      // eslint-disable-next-line testing-library/no-node-access
      const description = article.querySelector('p');
      expect(description).toHaveTextContent(expected.description);

      const heading = within(article).getByTestId('heading');
      expect(heading.tagName).toBe('H2');
      expect(heading).toHaveTextContent(expected.heading);
    }

    // eslint-disable-next-line testing-library/no-node-access
    fireEvent.click(articles[0].querySelector('.details') as Element);
  });

  test('renders all hats when printing', () => {
    usePrintMock.mockReturnValue([true]);
    const { container } = render(<Hats />);

    // eslint-disable-next-line testing-library/no-node-access
    const root = container.firstChild;
    expect(root).toBeInstanceOf(HTMLElement);
    expect((root as Element).tagName).toBe('DIV');
    // eslint-disable-next-line testing-library/no-node-access
    expect((root as Element).childElementCount).toBe(4);

    // eslint-disable-next-line testing-library/no-node-access
    const articles = (root as Element).querySelectorAll('article');
    expect(articles).toHaveLength(4);

    // eslint-disable-next-line testing-library/no-node-access
    fireEvent.click(articles[0].querySelector('.details') as Element);
  });
});
