import { PROJECT_LINKS } from '../config/links';

export const PROJECTS = [
  {
    id: 'figureverse',
    num: '01',
    title: 'FIGUREVERSE',
    category: 'Full-Stack Web Application',
    desc: 'Anime E-Commerce Platform',
    summary:
      'An anime collectibles and merchandise e-commerce web application built on the MERN stack.',
    role: 'Full-Stack Developer',
    tech: ['React', 'Node', 'MongoDB'],
    image: '/projects/figureverse.webp',
    // TODO: Add verified architecture notes, screenshots, and live demo URL
    highlights: [
      'Built with React for responsive storefront browsing and interactive product views.',
      'Powered by Node.js and MongoDB for catalog data and backend application logic.',
    ],
    ...PROJECT_LINKS['figureverse'],
  },
  {
    id: 'celebrate',
    num: '02',
    title: 'CELEBRATE',
    category: 'Client & Freelance Platform',
    desc: 'Event Management Marketplace',
    summary:
      'An event management marketplace crafted to connect clients and event services through a clean, modern web experience.',
    role: 'Freelance / Full-Stack Developer',
    tech: ['React', 'Express', 'Tailwind'],
    image: '/projects/celebrate.webp',
    // TODO: Add verified client scope notes, screenshots, and live demo URL
    highlights: [
      'Delivered bespoke web project workflows tailored for event marketplace discovery.',
      'Engineered with React, Express.js, and Tailwind CSS for fast, responsive interactions.',
    ],
    ...PROJECT_LINKS['celebrate'],
  },
  {
    id: 'chitti-4-0',
    num: '03',
    title: 'CHITTI 4.0',
    category: 'Startup Hackathon • Full-Stack + IoT',
    desc: 'Smart Agricultural Protection System',
    summary:
      'An advanced IoT-based agricultural protection system integrating ESP32 hardware components with a scalable MERN backend.',
    role: 'Full-Stack + IoT Integration',
    tech: ['React', 'Node.js', 'ESP32', 'MongoDB'],
    image: '/projects/chitti.webp',
    // TODO: Add verified hardware telemetry details, screenshots, and live demo URL
    highlights: [
      'Integrated ESP32 hardware sensors and field devices with a Node.js and MongoDB backend.',
      'Built a React dashboard to monitor system state and agricultural protection workflows.',
    ],
    ...PROJECT_LINKS['chitti-4-0'],
  },
  {
    id: 'kevin-sports',
    num: '04',
    title: 'KEVIN SPORTS',
    category: 'Web Experience',
    desc: 'Premium Sports Landing Page',
    summary:
      'A high-craft sports brand landing experience backed by Next.js, Prisma, and PostgreSQL.',
    role: 'Full-Stack Developer',
    tech: ['Next.js', 'Prisma', 'PostgreSQL'],
    image: '/projects/kevin-sports.webp',
    // TODO: Add verified project case study notes, screenshots, and live demo URL
    highlights: [
      'Designed and built with Next.js for crisp visual presentation and modern routing.',
      'Structured relational data modeling with Prisma ORM and PostgreSQL.',
    ],
    ...PROJECT_LINKS['kevin-sports'],
  },
];

export function getProjectById(id) {
  return PROJECTS.find((p) => p.id === id) || null;
}
