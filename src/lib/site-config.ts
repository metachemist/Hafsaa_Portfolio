export const siteConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  name: 'Hafsa Shahid',
  role: 'Forward Deployed AI Engineer',
  bio: "Computer Science graduate from the University of Karachi, now freelancing: I build RAG systems and chatbots and integrate them into clients' existing systems. Before that, I spent six months as a Junior AI Engineer shipping production automation for B2B clients.",
  email: 'hafsahere01@gmail.com',
  location: 'Karachi, Pakistan',
  githubUsername: 'metachemist',
  linkedinUrl: 'https://www.linkedin.com/in/hafsashahid03/',
  githubUrl: 'https://github.com/metachemist',
  avatarUrl: '/images/portrait-web.jpg',
  faviconUrl: '/images/favicon.png',
  resumeUrl: '#resumes',
  /** One resume per role; all live in public/documents. */
  resumes: [
    { role: 'Forward Deployed AI Engineer', href: '/documents/Hafsa_Shahid_Forward_Deployed_AI_Engineer.pdf' },
    { role: 'AI Engineer', href: '/documents/Hafsa_Shahid_AI_Engineer.pdf' },
    { role: 'Full Stack Engineer', href: '/documents/Hafsa_Shahid_Full_Stack_Engineer.pdf' },
    { role: 'Software Engineer', href: '/documents/Hafsa_Shahid_Software_Engineer.pdf' },
    { role: 'Backend Engineer', href: '/documents/Hafsa_Shahid_Backend_Engineer.pdf' },
  ],
  refreshIntervalMs: 60_000,
} as const;
