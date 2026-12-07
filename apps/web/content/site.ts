import { SiteContentSchema, type SiteContent } from '@grvv/shared'

// Edit this file to change what the site shows. It is validated at build time,
// so a typo in a URL or a missing field fails the build instead of shipping.
const content: SiteContent = {
  profile: {
    name: 'Gaurav Sharma',
    handle: 'grvv',
    title: 'Senior Software Engineer',
    location: 'Gurgaon, India',
    bio: [
      'I have spent 9 years building, maintaining, and scaling web products with React, Next.js, TypeScript, and Node.js: taking them from architecture to delivery, leading cross-application migrations, and managing teams.',
      'With AI writing more of the code, I focus on where engineering judgment matters most: user experience, architecture, scale, and attention to detail.',
      'This site is the public end of a small platform I am building in the open: a Next.js front end, a Hono API, an Expo app for writing on the go, and a few AI features on top.',
    ],
    email: 'hello@grvv.me',
    links: [
      { label: 'GitHub', href: 'https://github.com/grvv' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/grvv' },
    ],
  },
  projects: [
    {
      name: 'grvv.me',
      description:
        'This site. A pnpm and Turborepo monorepo with a Next.js static export on Cloudflare Workers, shared Zod schemas, and a roadmap toward an API, a mobile writing app, and an AI assistant over the content.',
      tech: ['Next.js', 'TypeScript', 'Tailwind', 'Turborepo', 'Cloudflare Workers'],
      repo: 'https://github.com/grvv/grvv.me',
      year: 2026,
    },
    {
      name: 'mobx-devtools',
      description:
        "Contributor to MobX's official browser extension: migrated the build from Webpack 3 to Webpack 5 across 34 files, and fixed the dependency tree so installs no longer need --legacy-peer-deps.",
      tech: ['Webpack', 'Babel', 'ESLint', 'Mocha'],
      repo: 'https://github.com/mobxjs/mobx-devtools',
      year: 2024,
    },
  ],
  experience: [
    {
      company: 'CS Disco',
      role: 'Software Engineer III',
      start: '2024-08',
      end: '2026-11',
      highlights: [
        'Led the end-to-end technical design and build of a new data-collection and integration platform, from requirements and HLD/LLD docs through delivery.',
        'Upgraded Node.js across four apps and migrated Webpack to Rspack, making production builds 11.7x faster (117s to 10s) and dev startup 3.8x faster.',
        'Consolidated legacy frontends onto the new internal design system and raised automated test coverage on legacy repositories from 0% to 30–40% with AI-assisted workflows.',
      ],
    },
    {
      company: 'Pocket FM',
      role: 'Senior Software Engineer',
      start: '2023-07',
      end: '2024-08',
      highlights: [
        'Designed and built FrameFusion, an AI tool for marketing teams to generate images and stitch them into videos, from wireframes to deployment.',
        'Built NewsRoom, a blog and news platform on a headless CMS and Next.js.',
        'Led the migration to TypeScript and Vite, cutting build times by over 70%, and managed two teams with 8 developers in total.',
      ],
    },
    {
      company: 'Brainly',
      role: 'Senior Software Engineer',
      start: '2022-11',
      end: '2023-06',
      highlights: [
        'Led frontend SEO growth experiments on visibility and interlinking, and shipped features for millions of users in the United States with Next.js, GraphQL, and Apollo.',
      ],
    },
    {
      company: 'Freelance',
      role: 'Software Engineer',
      start: '2022-05',
      end: '2022-08',
      highlights: [
        'Container Xchange: shipped growth-team features in an Nx monorepo with Angular and RxJS.',
        'Ennova TechLabs: delivered a cross-platform React Native pilot app in one month.',
      ],
    },
    {
      company: 'Tech9',
      role: 'Software Engineer',
      start: '2021-02',
      end: '2022-05',
      highlights: [
        'Built web applications with React, Next.js, MobX, and Apollo, and migrated a legacy AngularJS codebase to React.',
      ],
    },
    {
      company: 'UserIQ',
      role: 'Software Engineer',
      start: '2020-06',
      end: '2021-02',
      highlights: [
        'Led the adoption of React Hooks and Redux Toolkit, and supported a new customer health dashboard.',
      ],
    },
    {
      company: 'Kontext',
      role: 'Full Stack Developer',
      start: '2019-11',
      end: '2020-06',
      highlights: [
        'One of 4 engineers behind v1 of the Top Parent app, which grew from 100K+ launch downloads to 500K+.',
      ],
    },
    {
      company: 'Zenways.io',
      role: 'Web Application Developer',
      start: '2018-02',
      end: '2019-11',
      highlights: [
        'Founding-team member; built and led the frontend team through the company’s acquisition by the EMIZA Group.',
      ],
    },
  ],
}

export const site = SiteContentSchema.parse(content)
