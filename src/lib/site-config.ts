export const siteConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  name: 'Hafsa Shahid',
  role: 'AI Engineer & Full Stack Engineer',
  bio: "Computer Science graduate from the University of Karachi with six months as a Junior AI Engineer at an agentic-AI startup. I build retrieval pipelines and agent workflows in Python and TypeScript, along with the FastAPI, PostgreSQL and Next.js systems around them, with tests, migrations, CI and evals. I've scoped, deployed and debugged automation for B2B clients in production.",
  email: 'hafsahere01@gmail.com',
  location: 'Karachi, Pakistan',
  githubUsername: 'metachemist',
  linkedinUrl: 'https://www.linkedin.com/in/hafsashahid03/',
  githubUrl: 'https://github.com/metachemist',
  avatarUrl: '/images/portrait.jpg',
  faviconUrl: '/images/favicon.png',
  resumeUrl: '#resumes',
  /** One resume per role; all live in public/documents. */
  resumes: [
    { role: 'AI Engineer', href: '/documents/Hafsa_Shahid_AI_Engineer.pdf' },
    { role: 'Forward Deployed AI Engineer', href: '/documents/Hafsa_Shahid_Forward_Deployed_AI_Engineer.pdf' },
    { role: 'Full Stack Engineer', href: '/documents/Hafsa_Shahid_Full_Stack_Engineer.pdf' },
    { role: 'Software Engineer', href: '/documents/Hafsa_Shahid_Software_Engineer.pdf' },
    { role: 'Backend Engineer', href: '/documents/Hafsa_Shahid_Backend_Engineer.pdf' },
  ],
  refreshIntervalMs: 60_000,
} as const;
