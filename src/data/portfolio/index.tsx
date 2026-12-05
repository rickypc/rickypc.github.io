/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { LayoutProps } from '@site/src/components/common/Layout';
import Link from '@site/src/components/common/Link';
import type { IntroProps } from '@site/src/components/common/Preamble';
import { type FaqItems, oneLine, type SchemaType } from '@site/src/data/common';

export const catalog = [
  {
    description: (
      <>
        I work on a consumer credit platform at one of the nation's major credit bureaus. Millions
        of people use it free on web and mobile to pull secure credit reports, check scores, and set
        up identity monitoring while they track their own financial health.
        <Link href="https://www.experian.com/money/experian-smart-money/" title="Smart Money">
          Smart Money
        </Link>
        extends it into digital banking: checking and savings accounts, pre-approved credit cards,
        and loan options picked for each person. One service inside answers in 50 ms at p99 across
        tens of billions of records every month, and it has gone 5+ years without a production
        defect. It costs about 5% of what a licensed replacement would run per year.
      </>
    ),
    href: 'https://experian.com',
    images: [
      {
        alt: 'Experian Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-landing.webp').default,
        },
      },
      {
        alt: 'Experian Smart Money',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-smart-money.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-smart-money.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-smart-money.webp').default,
        },
      },
      {
        alt: 'Experian Pre-approved Credit Card',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-credit-card.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-credit-card.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-credit-card.webp').default,
        },
      },
      {
        alt: 'Experian Free Credit Score',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-free-credit-score.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-free-credit-score.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-free-credit-score.webp').default,
        },
      },
      {
        alt: 'Experian Free Credit Report',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-free-credit-report.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-free-credit-report.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-free-credit-report.webp').default,
        },
      },
      {
        alt: 'Experian Credit Score',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-credit-score.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-credit-score.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-credit-score.webp').default,
        },
      },
      {
        alt: 'Experian Credit Report',
        picture: {
          avif: require('@site/src/pages/portfolio/img/experian-credit-report.avif').default,
          fallback: require('@site/src/pages/portfolio/img/experian-credit-report.jpg'),
          webp: require('@site/src/pages/portfolio/img/experian-credit-report.webp').default,
        },
      },
    ],
    prefix: 'experian',
    summary:
      oneLine(`I maintain the consumer credit platform at Experian. Millions of people use it free
      on web and mobile for secure credit reports, credit scores, and identity monitoring, and
      Smart Money extends it into digital banking. One service inside answers in 50 ms at p99
      across tens of billions of records a month. It has gone 5+ years without a production
      defect, and it runs at about 5% of a licensed replacement's yearly cost.`),
    tags: ['Python', 'React', 'AWS', 'Linux', 'C#', 'TypeScript', 'Go', 'MySQL', 'PHP', 'REST'],
    title: 'Consumer Credit & Financial Wellness Platform',
  },
  {
    description: (
      <>
        CheetahMail carried email marketing for
        <Link href="https://www.yahoo.com" title="Yahoo!">
          Yahoo!
        </Link>
        ,
        <Link href="https://www.starbucks.com" title="Starbucks">
          Starbucks
        </Link>
        ,
        <Link href="https://www.walgreens.com" title="Walgreens">
          Walgreens
        </Link>
        ,
        <Link href="https://www.siriusxm.com" title="SiriusXM">
          SiriusXM
        </Link>
        , and
        <Link href="https://www.carnivalcorp.com" title="Carnival">
          Carnival
        </Link>
        at billions of emails a day on a B2B platform. Marketing teams built their lists, watched
        what each send did, and read the numbers back. It was the first time I worked at that scale.
        The Pinnacle Award on the
        <Link href="/timeline" title="Timeline">
          Timeline
        </Link>
        came from this work, and every later project is judged by it.
      </>
    ),
    href: 'https://meetmarigold.com',
    images: [
      {
        alt: 'Experian CheetahMail Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/cheetahmail-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/cheetahmail-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/cheetahmail-landing.webp').default,
        },
      },
      {
        alt: 'Experian CheetahMail Japan',
        picture: {
          avif: require('@site/src/pages/portfolio/img/cheetahmail-japan.avif').default,
          fallback: require('@site/src/pages/portfolio/img/cheetahmail-japan.jpg'),
          webp: require('@site/src/pages/portfolio/img/cheetahmail-japan.webp').default,
        },
      },
      {
        alt: 'Experian CheetahMail Netherlands',
        picture: {
          avif: require('@site/src/pages/portfolio/img/cheetahmail-netherlands.avif').default,
          fallback: require('@site/src/pages/portfolio/img/cheetahmail-netherlands.jpg'),
          webp: require('@site/src/pages/portfolio/img/cheetahmail-netherlands.webp').default,
        },
      },
      {
        alt: 'Experian CheetahMail Hong Kong',
        picture: {
          avif: require('@site/src/pages/portfolio/img/cheetahmail-hongkong.avif').default,
          fallback: require('@site/src/pages/portfolio/img/cheetahmail-hongkong.jpg'),
          webp: require('@site/src/pages/portfolio/img/cheetahmail-hongkong.webp').default,
        },
      },
      {
        alt: 'Experian CheetahMail China',
        picture: {
          avif: require('@site/src/pages/portfolio/img/cheetahmail-china.avif').default,
          fallback: require('@site/src/pages/portfolio/img/cheetahmail-china.jpg'),
          webp: require('@site/src/pages/portfolio/img/cheetahmail-china.webp').default,
        },
      },
    ],
    prefix: 'cheetahmail',
    summary: oneLine(`CheetahMail carried email marketing for Yahoo!, Starbucks, Walgreens,
      SiriusXM, and Carnival at billions of emails a day. Marketing teams could build their lists,
      track each send, and read the numbers back. It set the bar every later project is judged
      by.`),
    tags: ['Python', 'Linux', 'Oracle', 'C#', 'TypeScript', 'Perl', 'REST'],
    title: 'Enterprise Email Marketing Platform',
  },
  {
    description: (
      <>
        This one ran at scale from the start. Sellers published live event inventory - sports,
        concerts, and theater - straight into
        <Link href="https://www.yahoo.com" title="Yahoo!">
          Yahoo!
        </Link>
        's high-traffic ecosystem over a
        <Link href="https://en.wikipedia.org/wiki/SOAP" title="SOAP">
          SOAP
        </Link>
        Web Services interface. It held millions of user sessions at steady performance under heavy
        load. Event discovery and purchasing served a global audience, and the full-stack vision
        from
        <Link href="https://www.tickpick.com" title="RazorGator">
          RazorGator
        </Link>
        got its public test here. One team owned the call on both sides of the wire.
      </>
    ),
    href: undefined,
    images: [
      {
        alt: 'Yahoo! Tickets Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/yahoo-tickets-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/yahoo-tickets-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/yahoo-tickets-landing.webp').default,
        },
      },
      {
        alt: 'Yahoo! Tickets Category',
        picture: {
          avif: require('@site/src/pages/portfolio/img/yahoo-tickets-category.avif').default,
          fallback: require('@site/src/pages/portfolio/img/yahoo-tickets-category.jpg'),
          webp: require('@site/src/pages/portfolio/img/yahoo-tickets-category.webp').default,
        },
      },
      {
        alt: 'Yahoo! Tickets Search',
        picture: {
          avif: require('@site/src/pages/portfolio/img/yahoo-tickets-search.avif').default,
          fallback: require('@site/src/pages/portfolio/img/yahoo-tickets-search.jpg'),
          webp: require('@site/src/pages/portfolio/img/yahoo-tickets-search.webp').default,
        },
      },
    ],
    prefix: 'yahoo-tickets',
    summary: oneLine(`Yahoo! Tickets carried live event inventory - sports, concerts, and theater -
      into Yahoo!'s ecosystem. It served millions of user sessions at steady performance under
      heavy load, and it was the public test for the full-stack vision I brought from RazorGator.`),
    tags: ['C#', 'TypeScript', 'SQL Server', 'PHP', 'REST', 'XML'],
    title: 'Yahoo! Tickets',
  },
  {
    description: (
      <>
        Independent work, built to last. A custom
        <Link href="https://wordpress.com" title="WordPress">
          WordPress
        </Link>
        plugin powered
        <Link href="https://gigaom.com" title="GigaOm">
          GigaOm
        </Link>
        's reporting on startups, emerging technologies, and industry trends across several
        channels. The site reached millions of visitors a month, and the editors published without
        waiting on a release. Esteban Chavez's testimonial on the
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        page came from this work, as did the retail and logistics entries below. All of it sat
        outside any single employer.
      </>
    ),
    href: 'https://gigaom.com',
    images: [
      {
        alt: 'GigaOm Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-landing.webp').default,
        },
      },
      {
        alt: 'GigaOm Apple',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-apple.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-apple.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-apple.webp').default,
        },
      },
      {
        alt: 'GigaOm Clean Tech',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-cleantech.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-cleantech.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-cleantech.webp').default,
        },
      },
      {
        alt: 'GigaOm Cloud',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-cloud.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-cloud.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-cloud.webp').default,
        },
      },
      {
        alt: 'GigaOm Collaboration',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-collaboration.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-collaboration.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-collaboration.webp').default,
        },
      },
      {
        alt: 'GigaOm Mobile',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-mobile.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-mobile.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-mobile.webp').default,
        },
      },
      {
        alt: 'GigaOm Video',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-video.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-video.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-video.webp').default,
        },
      },
      {
        alt: 'GigaOm Events',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-events.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-events.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-events.webp').default,
        },
      },
      {
        alt: 'GigaOm TV',
        picture: {
          avif: require('@site/src/pages/portfolio/img/gigaom-tv.avif').default,
          fallback: require('@site/src/pages/portfolio/img/gigaom-tv.jpg'),
          webp: require('@site/src/pages/portfolio/img/gigaom-tv.webp').default,
        },
      },
    ],
    prefix: 'gigaom',
    summary: oneLine(`A custom publishing plugin carried GigaOm's coverage of startups, emerging
      technologies, and industry trends across several channels. The site reached millions of
      visitors a month, and the editors published without waiting on a release.`),
    tags: ['PHP', 'TypeScript', 'MySQL', 'REST'],
    title: 'GigaOm Publishing Platform',
  },
  {
    description: (
      <>
        My first transactional commerce role. An online marketplace for reselling tickets to sports,
        theater, and concert events, plus travel packages for major games. It served both
        <Link href="https://en.wikipedia.org/wiki/Business-to-business" title="B2B">
          B2B
        </Link>
        and
        <Link href="https://en.wikipedia.org/wiki/Direct-to-consumer" title="B2C">
          B2C
        </Link>
        buyers. Search, checkout, and partner integrations all had to hold up, and the work spanned
        more than one business line. The mix of parts taught me one lesson early: the same person
        has to be able to see all of it. That lesson anchors the
        <Link href="/about" title="About">
          About
        </Link>
        philosophy I work from now.
      </>
    ),
    href: 'https://www.tickpick.com',
    images: [
      {
        alt: 'RazorGator Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/razorgator-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/razorgator-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/razorgator-landing.webp').default,
        },
      },
      {
        alt: 'RazorGator FOX Sports',
        picture: {
          avif: require('@site/src/pages/portfolio/img/razorgator-foxsports.avif').default,
          fallback: require('@site/src/pages/portfolio/img/razorgator-foxsports.jpg'),
          webp: require('@site/src/pages/portfolio/img/razorgator-foxsports.webp').default,
        },
      },
      {
        alt: 'RazorGator Tickets.com',
        picture: {
          avif: require('@site/src/pages/portfolio/img/razorgator-ticketscom.avif').default,
          fallback: require('@site/src/pages/portfolio/img/razorgator-ticketscom.jpg'),
          webp: require('@site/src/pages/portfolio/img/razorgator-ticketscom.webp').default,
        },
      },
      {
        alt: 'RazorGator MSN',
        picture: {
          avif: require('@site/src/pages/portfolio/img/razorgator-msn.avif').default,
          fallback: require('@site/src/pages/portfolio/img/razorgator-msn.jpg'),
          webp: require('@site/src/pages/portfolio/img/razorgator-msn.webp').default,
        },
      },
      {
        alt: 'RazorGator Jacksonville',
        picture: {
          avif: require('@site/src/pages/portfolio/img/razorgator-jacksonville.avif').default,
          fallback: require('@site/src/pages/portfolio/img/razorgator-jacksonville.jpg'),
          webp: require('@site/src/pages/portfolio/img/razorgator-jacksonville.webp').default,
        },
      },
    ],
    prefix: 'razorgator',
    summary:
      oneLine(`A ticket marketplace for sports, concerts, theater, and travel packages for major
      games, serving both B2B and B2C buyers. Search, checkout, and partner integrations had to
      hold up across several business lines. It was my first transactional commerce role.`),
    tags: ['C#', 'TypeScript', 'SQL Server', 'MySQL', 'ASP.NET', 'REST', 'XML'],
    title: 'RazorGator Ticket Marketplace',
  },
  {
    description:
      oneLine(`A 33-year music retailer, opened to the world. The storefront carried the shop's
      full product information and its whole inventory to musicians worldwide, with browsing that
      showed the same care for instruments and sound. Every independent retail entry in this
      catalog teaches the same lesson with different goods: the system serves the brand.`),
    href: 'https://www.rainbowguitars.com',
    images: [
      {
        alt: 'Rainbow Guitars',
        picture: {
          avif: require('@site/src/pages/portfolio/img/rainbowguitars.avif').default,
          fallback: require('@site/src/pages/portfolio/img/rainbowguitars.jpg'),
          webp: require('@site/src/pages/portfolio/img/rainbowguitars.webp').default,
        },
      },
    ],
    prefix: 'rainbow-guitars',
    summary: oneLine(`An online store for a 33-year music retailer. The shop's full product
      information and inventory reached musicians worldwide, with browsing that showed the same
      care for instruments and sound.`),
    tags: ['C#', 'TypeScript', 'SQL Server', 'ASP.NET', 'REST'],
    title: 'Rainbow Guitars E-Commerce Platform',
  },
  {
    description: (
      <>
        Handmade goods need a quiet, confident stage. This storefront presented handcrafted, artisan
        products in the brand's own look and values. It is one of the four catalog entries no longer
        live today. Businesses change; how they were built does not. The
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        page holds the partners who were there.
      </>
    ),
    href: undefined,
    images: [
      {
        alt: 'Fortini Home',
        picture: {
          avif: require('@site/src/pages/portfolio/img/fortinihome.avif').default,
          fallback: require('@site/src/pages/portfolio/img/fortinihome.jpg'),
          webp: require('@site/src/pages/portfolio/img/fortinihome.webp').default,
        },
      },
    ],
    prefix: 'fortini-home',
    summary: oneLine(`A storefront for handcrafted, artisan products, presented in the brand's own
      look and values. It is one of the four catalog entries no longer live today.`),
    tags: ['C#', 'TypeScript', 'SQL Server', 'ASP.NET', 'REST'],
    title: 'Fortini Home Artisan Retail Platform',
  },
  {
    description: (
      <>
        A trade show is logistics with a deadline. This system served exhibitors, exhibit houses,
        and event organizers around the world. Clients booked international shipping, tracked each
        crate, and kept the deadlines their shows ran on. Many moving parts on a clock: that pattern
        runs through this body of work, and it leads straight to the event-driven work on the
        <Link href="/resume" title="Resume">
          Resume
        </Link>
        .
      </>
    ),
    href: undefined,
    images: [
      {
        alt: 'Exhibit Transport',
        picture: {
          avif: require('@site/src/pages/portfolio/img/exhibittransport.avif').default,
          fallback: require('@site/src/pages/portfolio/img/exhibittransport.jpg'),
          webp: require('@site/src/pages/portfolio/img/exhibittransport.webp').default,
        },
      },
    ],
    prefix: 'exhibit-transport',
    summary: oneLine(`A global system for exhibit shipping: exhibitors, exhibit houses, and event
      organizers booked international freight and tracked each crate against show deadlines.`),
    tags: ['PHP', 'TypeScript', 'MySQL'],
    title: 'Exhibit Transport Logistics Platform',
  },
  {
    description: (
      <>
        <Link href="https://en.wikipedia.org/wiki/BMX_bike" title="BMX">
          BMX
        </Link>
        gear takes a beating.
        <Link href="https://www.sandmbikes.com" title="S&M Bikes">
          S&M Bikes
        </Link>
        needed a storefront as bold as its brand. The site showed the rugged, high-performance BMX
        products built for hard use, and it had to take the same punishment and keep running. That
        durability bar is the one I carried into the Experian service later.
      </>
    ),
    href: 'https://www.sandmbikes.com',
    images: [
      {
        alt: 'S&M Bikes',
        picture: {
          avif: require('@site/src/pages/portfolio/img/sandmbikes.avif').default,
          fallback: require('@site/src/pages/portfolio/img/sandmbikes.jpg'),
          webp: require('@site/src/pages/portfolio/img/sandmbikes.webp').default,
        },
      },
    ],
    prefix: 'sm-bikes',
    summary: oneLine(`A storefront as bold as the S&M Bikes brand, showing rugged, high-performance
      BMX products built for hard use. The site had to take the same punishment as the bikes and
      keep running.`),
    tags: ['PHP', 'TypeScript', 'MySQL'],
    title: 'S&M Bikes Commerce Platform',
  },
  {
    description: (
      <>
        This platform ran service work as a system.
        <Link href="https://www.clippercorp.com" title="Clipper Corp">
          Clipper Corp
        </Link>
        used it to deliver client-facing work that raised revenue and lowered operating cost, for a
        global audience. It is the cost-design discipline in one line: build the thing that raises
        revenue and lowers cost, then keep it running for years.
      </>
    ),
    href: 'https://www.clippercorp.com',
    images: [
      {
        alt: 'Clipper Corp',
        picture: {
          avif: require('@site/src/pages/portfolio/img/clippercorp.avif').default,
          fallback: require('@site/src/pages/portfolio/img/clippercorp.jpg'),
          webp: require('@site/src/pages/portfolio/img/clippercorp.webp').default,
        },
      },
    ],
    prefix: 'clipper-corp',
    summary: oneLine(`A platform that delivered Clipper Corp's service work to a global audience. It
      raised revenue and lowered operating cost, and it has kept running for years.`),
    tags: ['PHP', 'TypeScript', 'MySQL'],
    title: 'Clipper Corp Service Solutions Platform',
  },
  {
    description: (
      <>
        Tracking a fleet in real time, before that was normal. This wireless asset-management system
        followed vehicles and high-value equipment continuously. The work ran on
        <Link href="https://en.wikipedia.org/wiki/Global_Positioning_System" title="GPS">
          GPS
        </Link>
        monitoring, telemetry over the internet, and a web interface. Clients saw where each asset
        sat, got alerts, and planned maintenance around them. It set the groundwork for connected
        mobility and large-scale fleet tracking. The telemetry habits I built here later took the
        Experian service from frequent production issues to month-long stability within a month (see
        <Link href="/resume" title="Resume">
          Resume
        </Link>
        ).
      </>
    ),
    href: 'https://www.airiq.com',
    images: [
      {
        alt: 'Aircept Landing',
        picture: {
          avif: require('@site/src/pages/portfolio/img/aircept-landing.avif').default,
          fallback: require('@site/src/pages/portfolio/img/aircept-landing.jpg'),
          webp: require('@site/src/pages/portfolio/img/aircept-landing.webp').default,
        },
      },
      {
        alt: 'Aircept NationTrack',
        picture: {
          avif: require('@site/src/pages/portfolio/img/aircept-nationstrack.avif').default,
          fallback: require('@site/src/pages/portfolio/img/aircept-nationstrack.jpg'),
          webp: require('@site/src/pages/portfolio/img/aircept-nationstrack.webp').default,
        },
      },
      {
        alt: 'Aircept RentalTrack',
        picture: {
          avif: require('@site/src/pages/portfolio/img/aircept-rentaltrack.avif').default,
          fallback: require('@site/src/pages/portfolio/img/aircept-rentaltrack.jpg'),
          webp: require('@site/src/pages/portfolio/img/aircept-rentaltrack.webp').default,
        },
      },
    ],
    prefix: 'airiq',
    summary: oneLine(`Continuous tracking of vehicles and high-value equipment over GPS monitoring
      and internet telemetry. Clients saw where each asset sat and got alerts. It set the groundwork
      for connected mobility and large-scale fleet tracking.`),
    tags: ['C#', 'TypeScript', 'SQL Server', 'ASP.NET', 'REST'],
    title: 'Real-Time GPS Asset Tracking Platform',
  },
  {
    description: (
      <>
        A national youth clothing brand, online for the first time. The platform put AnchorBlue's
        full catalog online with product discovery, merchandising, and checkout. It carried the
        brand past its physical stores and gave shoppers a retail experience that matched them. No
        longer live today; like every entry in this catalog, the work stays verifiable through the
        partners on the
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        page.
      </>
    ),
    href: undefined,
    images: [
      {
        alt: 'AnchorBlue Community',
        picture: {
          avif: require('@site/src/pages/portfolio/img/anchorblue-community.avif').default,
          fallback: require('@site/src/pages/portfolio/img/anchorblue-community.jpg'),
          webp: require('@site/src/pages/portfolio/img/anchorblue-community.webp').default,
        },
      },
      {
        alt: 'AnchorBlue Girls',
        picture: {
          avif: require('@site/src/pages/portfolio/img/anchorblue-girls.avif').default,
          fallback: require('@site/src/pages/portfolio/img/anchorblue-girls.jpg'),
          webp: require('@site/src/pages/portfolio/img/anchorblue-girls.webp').default,
        },
      },
    ],
    prefix: 'anchorblue',
    summary: oneLine(`AnchorBlue's first online store: the brand's full catalog with product
      discovery, merchandising, and checkout. No longer live today.`),
    tags: ['PHP', 'TypeScript', 'MySQL', 'REST'],
    title: 'AnchorBlue E-Commerce Platform',
  },
  {
    description: (
      <>
        Every wheel is built to order.
        <Link href="https://wheelbuilder.com" title="WheelBuilder">
          WheelBuilder
        </Link>
        's platform carried its commitment to high-quality wheel craftsmanship online. Riders
        configured their own wheels, picked each part, and ordered from anywhere in the world. That
        precision work is the same discipline that later held the Experian service at 50 ms p99 for
        5+ years with no production defects.
      </>
    ),
    href: 'https://wheelbuilder.com',
    images: [
      {
        alt: 'WheelBuilder',
        picture: {
          avif: require('@site/src/pages/portfolio/img/wheelbuilder.avif').default,
          fallback: require('@site/src/pages/portfolio/img/wheelbuilder.jpg'),
          webp: require('@site/src/pages/portfolio/img/wheelbuilder.webp').default,
        },
      },
    ],
    prefix: 'wheelbuilder',
    summary: oneLine(`A made-to-order wheel store. Riders configured their own wheels, picked each
      part, and ordered from anywhere in the world. The precision work carries the brand's
      commitment to craftsmanship online.`),
    tags: ['PHP', 'TypeScript', 'MySQL', 'REST'],
    title: 'WheelBuilder Custom Wheel Platform',
  },
  {
    description: (
      <>
        An engineering firm, extended into a digital marketplace. This services platform carried a
        respected engineering and management firm online. Clients could reach the firm, send work,
        and follow it through, and the firm kept their trust as the work grew. A colleague's
        testimonial sits on the
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        page says what that work was like to be in the middle of.
      </>
    ),
    href: 'https://www.pacificaservices.com',
    images: [
      {
        alt: 'Pacifica Services',
        picture: {
          avif: require('@site/src/pages/portfolio/img/pacificaservices.avif').default,
          fallback: require('@site/src/pages/portfolio/img/pacificaservices.jpg'),
          webp: require('@site/src/pages/portfolio/img/pacificaservices.webp').default,
        },
      },
    ],
    prefix: 'pacifica-services',
    summary: oneLine(`A services platform that carried a respected engineering and management firm
      online. Clients could reach the firm, send work, and follow it through.`),
    tags: ['PHP', 'TypeScript', 'MySQL'],
    title: 'Pacifica Services Engineering Platform',
  },
];

export const catalogMap = Object.fromEntries(catalog.map((item) => [item.prefix, item]));

export const faqItems: FaqItems[] = [
  {
    answer:
      oneLine(`15 production systems. They span cloud (Experian Credit & Financial Wellness), email
      marketing (CheetahMail, which carried Yahoo!, Starbucks, Walgreens, SiriusXM, and Carnival),
      ticketing (Yahoo! Tickets and RazorGator, with FOX Sports, Tickets.com, and MSN partners),
      media (GigaOm, at millions of monthly visitors), retail (Rainbow Guitars, AnchorBlue, S&M
      Bikes, WheelBuilder, Fortini Home), logistics (Exhibit Transport), and engineering (Pacifica
      Services). Together they are the core of my body of work, and every one ran under real
      load.`),
    question: 'What breadth of systems has Ricky actually shipped?',
  },
  {
    answer:
      oneLine(`The numbers sit at both ends of the catalog. CheetahMail pushed a billion emails a
      day, a decade ago, at minimum error rate. The Experian service I maintain today holds 50 ms
      p99, tens of billions of records a month, and 5+ years with no production defects. The first
      taught me volume. The second taught me that durability is a design choice - the
      5%-of-replacement-cost discipline that runs through this site.`),
    question: 'Can Ricky point to systems that operate at real scale?',
  },
  {
    answer:
      oneLine(`Eight-plus languages in production: Python, Go, C#, PHP, TypeScript, Node.js, SQL
      Server, MySQL, Oracle. Cloud infrastructure: AWS Fargate, Lambda, Kinesis, EventBridge,
      SQS/SNS. React on the front end. I am learning Rust for fun. That breadth is what lets one
      person own a system end to end - the ownership model from the Home page, quantified on the
      Resume.`),
    question: 'What technology stack does Ricky cover across these projects?',
  },
  {
    answer:
      oneLine(`End-to-end ownership: the same person designs the architecture, writes the code, and
      runs the on-call. On the Experian service, that meant turning a system with production
      issues every 2-4 hours into one that sustains multi-day stability, then monthly stability,
      inside a month. The stability and consistency pattern from the Home page is a live
      architecture, proven here.`),
    question: "What is Ricky's role on each project - lead, IC, or something else?",
  },
  {
    answer:
      oneLine(`Concrete, and it recurs. The Experian service runs for roughly 5% of what a licensed
      replacement would cost per year - operations included, licensing alone far higher. An
      internal tool I built from the ground up for a tenant grew from under $100K a year in revenue
      to hundreds of millions of dollars. My systems still back that business today. That is the
      cost-design discipline, in dollars - the same numbers the Resume page itemizes.`),
    question: 'Are there measurable cost or revenue impacts tied to these projects?',
  },
  {
    answer:
      oneLine(`Every catalog entry maps to a company in my timeline: Experian Consumer Services,
      Experian CheetahMail, AirIQ, RazorGator, and Yahoo! Tickets. The independent projects -
      GigaOm, Rainbow Guitars, Fortini, S&M, Clipper, AnchorBlue, WheelBuilder, Pacifica Services -
      are delivery I ran with my partners across those same years, with no employment gaps between
      them. The Timeline and this Portfolio are two views of the same continuous work.`),
    question: 'How do these projects map back to the timeline and companies?',
  },
  {
    answer: oneLine(`Both, by design. CheetahMail carried email marketing for Yahoo!, Starbucks,
      Walgreens, SiriusXM, and Carnival, with list building, send tracking, and reporting.
      WheelBuilder and the GigaOm publishing system are the productized side: ordering from
      anywhere in the world, and media coverage across several channels (Apple, Clean Tech, Cloud,
      Mobile, Video, Events, TV). The span is deliberate, because breadth is what makes depth
      useful later.`),
    question: "Does Ricky's portfolio include both enterprise and consumer work?",
  },
  {
    answer:
      oneLine(`Every catalog entry carries its tags. The spread runs from Python, React, AWS, C#,
      TypeScript, Go, MySQL, PHP, and REST at Experian Consumer Services, to Python, Linux, Oracle,
      and Perl at Experian CheetahMail. RazorGator worked in C#, SQL Server, ASP.NET, and XML. The
      media and retail entries sit on PHP, TypeScript, and MySQL.`),
    question: 'Can I scan the technology stack for each project quickly?',
  },
  {
    answer:
      oneLine(`Every project ships with its gallery: production screenshots, images, or both. The
      counts run from 7 for Experian Consumer and 9 for GigaOm, to 5 each for CheetahMail and
      RazorGator, and 3 each for Yahoo! Tickets and AirIQ. Visual proof is part of the rigor, and
      the trust it built shows up in human voices on the Stories page.`),
    question: 'Is there visual proof for each project, not just descriptions?',
  },
  {
    answer: oneLine(`Four catalog items have no live link today: Yahoo! Tickets, Fortini, Exhibit
      Transport, and AnchorBlue. The rest link to live production sites. Every underlying claim
      stays verifiable through the testimonial authors on the Stories page, who worked on these
      projects with me.`),
    question: 'What if a project is no longer live - can I still verify it?',
  },
  {
    answer:
      oneLine(`Early in my career, my team built a highly visible data transformation feature. We
      shipped it on time. I had designed an elegant, decoupled architecture to scale into a
      long-term roadmap. Shortly after launch, the business shifted direction. The feature went
      obsolete, and we scrapped the codebase. A hard lesson in over-engineering for an unverified
      future. Since then I design MVP-first: meet today's requirements, keep tomorrow's roadmap at
      arm's length, and accept that it may never materialize. That lesson drives the
      essential-vs-decorative instinct on this site, codified as an operating philosophy on the
      About page.`),
    question:
      "What is a project where Ricky's judgment turned out to be wrong, and what did he learn?",
  },
];

export const intro: IntroProps = {
  description: (
    <>
      Hiring managers see inflated portfolio claims everywhere - big names, vague scale, and nothing
      to check. This catalog exists to be checked: 15 production systems across cloud, media,
      commerce, logistics, and ticketing. Each one was shipped, ran under real load, and is shown
      with the technology stack that brought it to life, the impact it delivered, and the lesson it
      taught. The
      <Link href="/timeline" title="Timeline">
        Timeline
      </Link>
      page gives the years behind them. Two peaks anchor the set: a billion emails a day at
      CheetahMail, and the
      <Link href="https://www.experian.com" title="Experian">
        Experian
      </Link>
      service I maintain at 50 ms p99, 5+ years with no production defects, at roughly 5% of what a
      licensed replacement would cost per year. One internal tool here grew its business from under
      $100K a year to hundreds of millions in revenue, and my systems still back that business
      today. This is the proof behind the promises on the
      <Link href="/" title="Home">
        Home
      </Link>
      page, and the raw material behind the
      <Link href="/resume" title="Resume">
        Resume
      </Link>
      page.
    </>
  ),
  title: 'Portfolio',
};

// Before layout assignment.
export const schema: SchemaType = 'CollectionPage';

export const layout: LayoutProps = {
  description: oneLine(`Fifteen shipped production systems, from a billion emails a day at
    CheetahMail to the Experian service at 50 ms p99. Each entry links to proof you can check.`),
  faq: { items: faqItems, slug: 'portfolio' },
  keywords: [
    'software engineering portfolio',
    'Yahoo! Tickets',
    'GigaOm',
    'RazorGator',
    'S&M Bikes',
    'e-commerce platforms',
    'React development',
    'micro-services architecture',
    'B2B and B2C systems',
    'scalable web applications',
    'engineering leadership',
    'ricky huang',
  ],
  /*
  metadatas: [
    <link
      as="font"
      fetchPriority="high"
      // eslint-disable-next-line global-require
      href={require('@site/src/font/yesevaone/OpNJno4ck8vc-xYpwWWxli1VWzfAw0Y.woff2').default}
      key={0}
      rel="preload"
      type="font/woff2"
    />,
    // Image preload won't match the actual loaded image due to screen size.
  ],
  */
  schema,
  title: 'Software Engineering Portfolio - 15 Systems',
};
