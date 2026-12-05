/*!
 * Copyright © 2015 Richard Huang <rickypc@users.noreply.github.com>
 * All rights reserved.
 */

import type { PictureInfo } from '@site/src/components/common/Image';
import type { LayoutProps } from '@site/src/components/common/Layout';
import Link from '@site/src/components/common/Link';
import type { IntroProps } from '@site/src/components/common/Preamble';
import {
  type FaqItems,
  humanizeYears,
  oneLine,
  type SchemaType,
  tenure,
} from '@site/src/data/common';
import type { JSX } from 'react';

export type TimelineProps = {
  affiliation: {
    children: string;
    href?: string;
    translate?: 'no' | 'yes';
  };
  className?: string;
  description: JSX.Element | string;
  picture: PictureInfo;
  prefix: string;
  title: {
    children: string;
    href?: string;
  };
  year: string;
};

export const faqItems: FaqItems[] = [
  {
    answer: oneLine(`My first degree was in architecture. I earned a Bachelor of Engineering in
      Architecture from Petra Christian University, then an MS in Software Engineering from Cal
      State Fullerton, where my final project received the Outstanding Graduate Project Award. The
      habit from both degrees is the same: plan the structure before you build it. That habit runs
      the software I ship today. The Home page tells the same story from the front.`),
    question: "What was Ricky's original background before software?",
  },
  {
    answer:
      oneLine(`${humanizeYears(tenure.experian.total, 'plus')} at Experian, across two business
      units: ${humanizeYears(tenure.experian.cheetahmail.total, 'plus')} at Experian CheetahMail and
      ${humanizeYears(tenure.experian.ecs.total, 'plus')} at Experian Consumer Services. I have held
      three roles there: Automation Engineer, Senior Automation Engineer, and Senior /
      Principal-level Software Engineer. The awards followed the work: the Platinum Aspire Award
      (top 1% performance) and roughly 20 EMF Hero and Spot Awards. I have stayed because the
      systems keep growing, and the person who shipped them is still the person who maintains
      them.`),
    question: 'How long has Ricky been at Experian, and in what roles?',
  },
  {
    answer:
      oneLine(`I joined Experian Consumer Services as an Automation Engineer and was promoted twice.
      Between promotions, I completed Stanford coursework in Machine Learning, Automata, and Mining
      Massive Datasets, and earned a Distinction in Mining Massive Datasets. I put the theory to
      work on the data side of the job. Later, I became the first in my company to set up
      spec-driven development, as the Home page shows.`),
    question: "What is the cadence of Ricky's promotions and continued learning?",
  },
  {
    answer: oneLine(`${humanizeYears(tenure.experian.total, 'plus')} in one place says the work has
      held me. A move would need to give me more say in design, a broader set of systems to shape,
      or a team further along the AI-native, spec-driven path I already lead. The Stories page
      describes what that next step could look like.`),
    question: oneLine(`Why would Ricky leave Experian after
      ${humanizeYears(tenure.experian.total, 'plus')}?`),
  },
  {
    answer: oneLine(`Three systems worth checking. At Experian CheetahMail I served as Software
      Development Lead, and the work earned the Pinnacle Award for powering email at the scale of a
      billion messages a day. Before that came real-time GPS asset tracking at AirIQ, and full-stack
      ticketing at RazorGator, including Yahoo! Tickets. Freelance projects ran in parallel
      throughout. The Portfolio page shows every one of those systems, with screenshots.`),
    question: 'What did Ricky build before Experian Consumer Services?',
  },
  {
    answer: oneLine(`No gaps. I joined Experian Consumer Services in ${tenure.experian.ecs.start},
      was promoted twice, and have moved through several roles there since. The earlier Experian
      CheetahMail tenure fed directly into that move. My real-time GPS work at AirIQ taught the
      telemetry and high-frequency data patterns I now apply to high-volume pipelines. The record is
      continuous, and the scope has grown with every role.`),
    question: 'Are there any unexplained gaps in the timeline?',
  },
];

export const intro: IntroProps = {
  description: (
    <>
      These milestones run newest first, with the earliest roots at the bottom. They start at
      architecture school with
      <Link href="https://petra.ac.id/?lang=en" title="Petra Christian University">
        Petra Christian University
      </Link>
      , where I learned to plan, design, and build physical structures. Software came next, as
      independent work in {tenure.start} - starting with
      <Link href="https://www.tickpick.com" title="RazorGator">
        RazorGator
      </Link>
      ,
      <Link href="https://www.airiq.com" title="AirIQ">
        AirIQ
      </Link>
      , then Experian CheetahMail, then
      <Link href="https://www.experian.com" title="Experian Consumer Services">
        Experian Consumer Services
      </Link>
      , where I work today. Each step gave me more to build. The whole record sits on the
      <Link href="/" title="Home">
        Home
      </Link>
      page, and the core projects on
      <Link href="/portfolio" title="Portfolio">
        Portfolio
      </Link>
      . Read those for the detail: the telemetry at AirIQ, the billion-message scale at CheetahMail,
      and the cost numbers on the
      <Link href="/resume" title="Resume">
        Resume
      </Link>
      page - 5% of a licensed replacement.
    </>
  ),
  title: 'Timeline',
};

// Before layout assignment.
export const schema: SchemaType = 'ProfilePage';

export const layout: LayoutProps = {
  description: oneLine(`${humanizeYears(tenure.total, 'plus')} in date order: architecture roots to
    current cloud platforms, every role and award verifiable at its own entry. Trace the arc, then
    check it.`),
  faq: { items: faqItems, slug: 'timeline' },
  keywords: [
    'career timeline',
    'software engineering milestones',
    'education journey',
    'Experian awards',
    'AirIQ',
    'Aircept',
    'RazorGator',
    'Petra Christian University',
    'California State University Fullerton',
    'Stanford University',
    'architecture to software',
    'tech career growth',
    'engineering promotions',
    'independent professional',
    'portfolio timeline',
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
  ],
  */
  schema,
  title: oneLine(`Career Timeline -
    ${humanizeYears(tenure.total, 'plus').replace('years', 'Years')}, Continuous Arc`),
};

export const timelines: TimelineProps[] = [
  {
    affiliation: {
      children: 'Experian Consumer Services',
      href: 'https://www.experian.com/corporate/experian-interactive',
      translate: 'no',
    },
    description: (
      <>
        The role I hold today, and the longest one. I accepted the
        <Link
          href="https://en.wikipedia.org/wiki/Software_engineering"
          title="Senior Software Engineer"
        >
          Senior Software Engineer
        </Link>
        role at
        <Link href="https://www.experian.com" title="Experian Consumer Services">
          Experian Consumer Services
        </Link>
        to lead the technical work and widen the range of what I build. The recognition followed the
        work: multiple Experian Platinum Aspire, EMF Hero - Above and Beyond, and recurring Experian
        Spot - Excellence in Action awards. Behind the recognition sits a mission-critical service
        holding 50 ms p99, 5+ years of zero defects, and running for about 5% of a licensed
        replacement's cost. The
        <Link href="/resume" title="Resume">
          Resume
        </Link>
        itemizes those systems as proof. The
        <Link href="/portfolio" title="Portfolio">
          Portfolio
        </Link>
        shows the wider platform that surrounds them.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/experian.avif').default,
      fallback: require('@site/src/pages/timeline/img/experian.jpg'),
      webp: require('@site/src/pages/timeline/img/experian.webp').default,
    },
    prefix: 'experian',
    title: {
      children: 'Principal-Level Senior Software Engineer',
      href: 'https://en.wikipedia.org/wiki/Software_engineering',
    },
    year: '2017 - Present',
  },
  {
    affiliation: {
      children: 'Stanford University',
      href: 'https://www.stanford.edu',
      translate: 'no',
    },
    description: (
      <>
        A deliberate pause for theory, set between two decades of practice. I completed advanced
        computer science coursework at
        <Link href="https://www.stanford.edu" title="Stanford University">
          Stanford University
        </Link>
        : Automata,
        <Link href="https://en.wikipedia.org/wiki/Machine_learning" title="Machine Learning">
          Machine Learning
        </Link>
        , and Mining Massive Datasets, and earned a Certificate of Completion with Distinction in
        Mining Massive Datasets for exceptional performance. Learning the rigor behind the work
        carried forward: I later became the first in my company to set up
        <Link
          href="https://developer.microsoft.com/blog/spec-driven-development-ai-native-engineering/#what-is-spec-driven-development"
          title="Spec-Driven Development"
        >
          spec-driven development
        </Link>
        <span> - learn the rigor, then ship against it.</span>
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/stanford.avif').default,
      fallback: require('@site/src/pages/timeline/img/stanford.jpg'),
      webp: require('@site/src/pages/timeline/img/stanford.webp').default,
    },
    prefix: 'stanford',
    title: {
      children: 'Advanced Studies, Data Science',
      href: 'https://online.stanford.edu/explore',
    },
    year: '2015',
  },
  {
    affiliation: {
      children: 'Experian Consumer Services',
      href: 'https://www.experian.com/corporate/experian-interactive',
      translate: 'no',
    },
    description: (
      <>
        The move into
        <Link href="https://www.experian.com" title="Experian">
          Experian
        </Link>
        . I took the Automation Engineer position at Experian Consumer Services and was promoted to
        Senior Automation Engineer, keeping the automated systems running and moving faster. Here
        the telemetry I tracked from
        <Link href="https://en.wikipedia.org/wiki/Global_Positioning_System" title="GPS">
          GPS
        </Link>
        signals at
        <Link href="https://www.airiq.com" title="AirIQ">
          AirIQ
        </Link>
        met the throughput of a billion emails a day at CheetahMail. Serving both taught me to
        design for cost, and every system since carries that habit.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/experian.avif').default,
      fallback: require('@site/src/pages/timeline/img/experian.jpg'),
      webp: require('@site/src/pages/timeline/img/experian.webp').default,
    },
    prefix: 'experian-automation',
    title: {
      children: 'Senior Automation Engineer',
      href: 'https://en.wikipedia.org/wiki/Automation_engineering',
    },
    year: '2013 - 2017',
  },
  {
    affiliation: {
      children: 'California State University, Fullerton',
      href: 'https://www.fullerton.edu',
      translate: 'no',
    },
    description: (
      <>
        The bridge between architecture and software. I graduated from
        <Link href="https://www.fullerton.edu" title="California State University, Fullerton">
          California State University, Fullerton
        </Link>
        with a Master's in Software Engineering. My final project received the Outstanding Graduate
        Project award for the Master of Science in Software Engineering. This is where the
        structural planning I learned at
        <Link href="https://petra.ac.id/?lang=en" title="Petra">
          Petra
        </Link>
        became system design - the ground the CheetahMail work that followed stood on. See
        <Link href="/portfolio" title="Portfolio">
          Portfolio
        </Link>
        for the systems and
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        for the people who were there. The degree papered over nothing; it named what I had already
        been doing.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/csuf.avif').default,
      fallback: require('@site/src/pages/timeline/img/csuf.jpg'),
      webp: require('@site/src/pages/timeline/img/csuf.webp').default,
    },
    prefix: 'calstate-fullerton',
    title: {
      children: 'Master of Science, Software Engineering',
      href: 'https://www.fullerton.edu/ecs/mse/about/',
    },
    year: '2005 - 2007',
  },
  {
    affiliation: {
      children: 'Experian CheetahMail',
      href: 'https://www.experian.com/marketing/',
      translate: 'no',
    },
    description: (
      <>
        The first system at planet scale. I accepted the
        <Link
          href="https://en.wikipedia.org/wiki/Software_engineering"
          title="Senior Software Engineer"
        >
          Senior Software Engineer
        </Link>
        role at Experian CheetahMail and was later promoted to Software Development Lead. I earned
        the Pinnacle award for engineering excellence, and the work behind it powered email at the
        scale of a billion messages a day
        <span> - traffic that taught me how architecture holds at that volume.</span> That scale is
        still the ceiling I measure new systems against. The
        <Link href="/portfolio" title="Portfolio">
          Portfolio
        </Link>
        page shows it with screenshots.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/cheetahmail.avif').default,
      fallback: require('@site/src/pages/timeline/img/cheetahmail.jpg'),
      webp: require('@site/src/pages/timeline/img/cheetahmail.webp').default,
    },
    prefix: 'cheetahmail',
    title: {
      children: 'Software Development Lead',
      href: 'https://en.wikipedia.org/wiki/Software_development',
    },
    year: '2005 - 2013',
  },
  {
    affiliation: {
      children: 'AirIQ (formerly Aircept)',
      href: 'https://www.airiq.com',
      translate: 'no',
    },
    description: (
      <>
        I took a Software Engineer position at AirIQ, building on the wireless asset management work
        previously developed under the Aircept name. The job put
        <Link href="https://en.wikipedia.org/wiki/Global_Positioning_System" title="GPS">
          GPS
        </Link>
        tracking systems and real-time data platforms in my hands. The telemetry patterns I learned
        here are the same ones that later took a mission-critical service with frequent production
        issues at
        <Link href="https://www.experian.com" title="Experian Consumer Services">
          Experian Consumer Services
        </Link>
        to month-long stability within a month. The
        <Link href="/resume" title="Resume">
          Resume
        </Link>
        page details that turnaround. I had not seen a system that size before AirIQ, and the
        lessons scaled with everything after it.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/airiq.avif').default,
      fallback: require('@site/src/pages/timeline/img/airiq.jpg'),
      webp: require('@site/src/pages/timeline/img/airiq.webp').default,
    },
    prefix: 'airiq',
    title: {
      children: 'Software Engineer',
      href: 'https://en.wikipedia.org/wiki/Software_engineering',
    },
    year: '2005',
  },
  {
    affiliation: {
      children: 'RazorGator',
      href: 'https://www.tickpick.com',
      translate: 'no',
    },
    description: (
      <>
        My earliest full-stack role came at
        <Link href="https://www.tickpick.com" title="RazorGator">
          RazorGator
        </Link>
        . I accepted a Web Developer position and built dynamic, user-focused web applications
        inside an e-commerce environment. This is where the full-stack habit first formed: the same
        person owns the call on both sides. The
        <Link href="https://www.yahoo.com" title="Yahoo!">
          Yahoo!
        </Link>
        Tickets integration built here has its own gallery on the
        <Link href="/portfolio" title="Portfolio">
          Portfolio
        </Link>
        page.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/razorgator.avif').default,
      fallback: require('@site/src/pages/timeline/img/razorgator.jpg'),
      webp: require('@site/src/pages/timeline/img/razorgator.webp').default,
    },
    prefix: 'razorgator',
    title: {
      children: 'Web Developer',
      href: 'https://en.wikipedia.org/wiki/Web_developer',
    },
    year: '2003 - 2005',
  },
  {
    affiliation: {
      children: 'Petra Christian University',
      href: 'https://petra.ac.id/?lang=en',
      translate: 'no',
    },
    description: (
      <>
        The roots of all of it. I graduated from
        <Link href="https://petra.ac.id/?lang=en" title="Petra Christian University">
          Petra Christian University
        </Link>
        with a Bachelor's degree in Architecture, learning to plan, design, and construct physical
        structures. Those skills later moved into
        <Link
          href="https://en.wikipedia.org/wiki/Software_engineering"
          title="Software Development"
        >
          software development
        </Link>
        and still set how I approach system design, structure, and user experience. The habit of
        planning the structure first opens the
        <Link href="/" title="Home">
          Home
        </Link>
        page and carries, decade by decade, into the
        <Link href="/resume" title="Resume">
          Resume
        </Link>
        's track record.
      </>
    ),
    picture: {
      avif: require('@site/src/pages/timeline/img/petra.avif').default,
      fallback: require('@site/src/pages/timeline/img/petra.jpg'),
      webp: require('@site/src/pages/timeline/img/petra.webp').default,
    },
    prefix: 'petra',
    title: {
      children: 'Bachelor of Engineering, Architecture',
      href: 'https://architecture.petra.ac.id/?lang=en',
    },
    year: '1993 - 1997',
  },
  {
    affiliation: { children: 'Self Employed', href: '/' },
    description: (
      <>
        The track that ran alongside the jobs. Independent work has run underneath every employed
        chapter since {tenure.start}. I have held several roles at once, shipping for one client
        while answering to the next. That body of work is the hands-on experience I bring to every
        partnership and employer. It runs as its own arc on
        <Link href="/portfolio" title="Portfolio">
          Portfolio
        </Link>
        <span> - </span>
        <Link href="https://gigaom.com" title="GigaOm">
          GigaOm
        </Link>
        ,
        <Link href="https://www.rainbowguitars.com" title="Rainbow Guitars">
          Rainbow Guitars
        </Link>
        , Fortini, Exhibit Transport,
        <Link href="https://www.sandmbikes.com" title="S&M Bikes">
          S&M Bikes
        </Link>
        ,
        <Link href="https://www.clippercorp.com" title="Clipper">
          Clipper
        </Link>
        , AnchorBlue,
        <Link href="https://wheelbuilder.com" title="WheelBuilder">
          WheelBuilder
        </Link>
        ,
        <Link href="https://www.pacificaservices.com" title="Pacifica">
          Pacifica
        </Link>
        <span> - and the partners behind those projects are the voices on the </span>
        <Link href="/stories" title="Stories">
          Stories
        </Link>
        page.
      </>
    ),
    // This is smaller size than the one in home.
    picture: {
      avif: require('@site/src/pages/timeline/img/self.avif').default,
      fallback: require('@site/src/pages/timeline/img/self.jpg'),
      webp: require('@site/src/pages/timeline/img/self.webp').default,
    },
    prefix: 'self-employed',
    title: {
      children: 'Independent Professional',
      href: 'https://en.wikipedia.org/wiki/Entrepreneurship',
    },
    year: '1995 - Present',
  },
];

export const timelineMap = Object.fromEntries(timelines.map((item) => [item.prefix, item]));
