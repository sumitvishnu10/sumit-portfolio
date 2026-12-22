export const PROJECTS = [
  {
    id: 'yuva-b2b-supplies',
    num: '01',
    title: 'YUVA B2B Supplies',
    category: 'Freelance Client • B2B Website',
    year: '2026',
    summary:
      'Company website presenting the supply categories and industries served by a Chennai-based B2B supplier.',
    description:
      'Company website built with React, Vite, GSAP, and ScrollTrigger animations alongside a PHP (PHPMailer) enquiry form configured for Hostinger hosting, presenting the supply categories and industries served by a Chennai-based B2B supplier.',
    tech: ['React', 'Vite', 'GSAP', 'PHP'],
    role: 'Freelance Full-Stack Developer',
    highlights: [
      'Built responsive React and Vite company views presenting commercial supply categories and industries served.',
      'Implemented GSAP and ScrollTrigger scroll animations across showcase sections.',
      'Added a PHP (PHPMailer) enquiry form configured for Hostinger production hosting.',
    ],
    liveUrl: 'https://yuvab2bsupplies.com',
    repoUrl: 'https://github.com/sumitvishnu10/yuva-b2b-supplies',
    featured: true,
    order: 1,
  },
  {
    id: 'kevin-sports',
    num: '02',
    title: 'Kevin Sports',
    category: 'Freelance Client • Retail Storefront',
    year: '2026',
    summary:
      'Freelance storefront landing page combining a sports product showcase with turf sections.',
    description:
      'Freelance storefront landing page developed for Kevin Sports using React, Vite, Tailwind CSS, and GSAP, combining responsive sports product collections with turf sections.',
    tech: ['React', 'Vite', 'Tailwind CSS', 'GSAP'],
    role: 'Freelance Full-Stack Developer',
    highlights: [
      'Built a responsive sports shop landing page with React, Vite, and Tailwind CSS.',
      'Added GSAP animations across product collections and turf showcase sections.',
    ],
    liveUrl: 'https://kevin-sports.vercel.app',
    repoUrl: 'https://github.com/sumitvishnu10/kevin-sports',
    featured: true,
    order: 2,
  },
  {
    id: 'chitti-4-0',
    num: '03',
    title: 'CHITTI 4.0 (CropGuard IoT)',
    category: 'Solar-Powered Crop Protection System',
    year: '2026',
    summary:
      'Solar-powered IoT crop protection system with ESP32 MQTT telemetry, YOLOv8 + OpenCV detection, and a React dashboard.',
    description:
      'Solar-powered IoT crop protection system combining PIR, ultrasonic, and vibration sensors on ESP32 over MQTT with real-time 4-class YOLOv8 Nano and OpenCV detection streamed to a Node.js API and React monitoring dashboard with MongoDB storage.',
    tech: ['ESP32', 'MQTT', 'YOLOv8', 'OpenCV', 'React', 'Node.js', 'MongoDB'],
    role: 'Full-Stack & IoT Developer',
    highlights: [
      'Solar-powered IoT system with PIR, ultrasonic and vibration sensors on ESP32, communicating over MQTT.',
      'Real-time detection of 4 classes (person, cow, dog, elephant) with YOLOv8 Nano and OpenCV at a 70% confidence threshold, sending results to a Node.js API.',
      'React monitoring dashboard with MongoDB storage; presented at a hackathon as Team Spectaculors.',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/sumitvishnu10/chitti_4.0',
    featured: true,
    order: 3,
  },
  {
    id: 'figureverse',
    num: '04',
    title: 'FigureVerse',
    category: 'MERN E-Commerce Platform',
    year: '2026',
    summary:
      'Full-stack MERN e-commerce platform for anime collectibles with JWT auth, payments, and Cloudinary media.',
    description:
      'Full-stack e-commerce platform for anime collectibles built on MongoDB, Express.js, React, and Node.js with a responsive dark-themed interface, JWT authentication, Stripe/Razorpay payment integration, and Cloudinary image management.',
    tech: ['MongoDB', 'Express.js', 'React', 'Node.js'],
    role: 'Full-Stack MERN Developer',
    highlights: [
      'Full-stack e-commerce platform for anime collectibles with a responsive dark-themed interface.',
      'JWT authentication, Stripe/Razorpay payment integration and Cloudinary image management.',
    ],
    liveUrl: null,
    repoUrl: 'https://github.com/sumitvishnu10/figureVerse',
    featured: true,
    order: 4,
  },
  {
    id: 'sai-saran-sports',
    num: '05',
    title: 'Sai Saran Sports',
    category: 'Freelance Client',
    year: null, // TODO: [MISSING] Add project year if desired
    summary:
      'Vintage-themed website designed for Sai Saran Sports, Chennai, using React Bits WebGL components.',
    description:
      'Vintage-themed website designed for Sai Saran Sports, Chennai, pairing React with interactive React Bits WebGL visual components.',
    tech: ['React', 'React Bits (WebGL)'],
    role: 'Freelance Full-Stack Developer',
    highlights: [
      'Designed a vintage-themed client website for Sai Saran Sports, Chennai.',
      'Built interactive sections using React and React Bits WebGL components.',
    ],
    liveUrl: null, // TODO: [MISSING] Add live URL if deployed
    repoUrl: 'https://github.com/sumitvishnu10/sairaran_sports',
    featured: true,
    order: 5,
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured).sort((a, b) => a.order - b.order);

export function getProjectById(id) {
  return PROJECTS.find((p) => p.id === id) || null;
}
