export type StationId =
  | 'origin'
  | 'faith'
  | 'music'
  | 'tech'
  | 'design'
  | 'creatives'
  | 'archive';

export type WorkCategory =
  | 'Motion Graphics'
  | 'Edits'
  | 'Direction'
  | 'Audio Recording Assist'
  | 'Music Score Recording'
  | 'Sound Design';

export interface WorkItem {
  id: string;
  youtubeId: string;
  title: string;
  subtitle: string;
  category: WorkCategory;
  pillar: 'music' | 'design' | 'creatives' | 'faith';
  year: string;
  credit: string;
  roleLabel: string;
}

export interface StationMeta {
  index: number;
  code: string;
  id: StationId;
  name: string;
  eyebrow: string;
  tagline: string;
  shortDescription: string;
  description: string;
  quote: string;
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  tags: string[];
  metaLabel: string;
  isPillar: boolean;
  /** Normalized progress t along the 3D camera journey [0..1] */
  t: number;
  /** World-space monument center [x, y, z] */
  monumentPos: [number, number, number];
  /** Camera resting position [x, y, z] when visiting this station */
  cameraPos: [number, number, number];
  /** Camera look-at target [x, y, z] */
  lookAt: [number, number, number];
  /** Where the open station title block sits on screen (opposite to 3D object) */
  cardSide: 'left' | 'right';
}

export const PROFILE = {
  name: 'Louis Ansal',
  fullName: 'Louis Ansal C A',
  headline: 'Music & Media Project Leadership · Technology · Catholic Ministry',
  shortHeadline: 'Creative Technologist · Musician · Designer · Storyteller',
  location: 'Ernakulam, Kerala, India',
  email: 'louisansalca@gmail.com',
  linkedin: 'https://linkedin.com/in/louisansal',
  cvUrl: `${import.meta.env.BASE_URL}Louis-Ansal-CV.pdf`,
  logoUrl: `${import.meta.env.BASE_URL}la-logo.png`,
  highlights: [
    'Head of Projects & Innovations · String Heads Music',
    'CUSAT University First Rank · M.Voc',
    'SARGAM 2024 Individual Champion – Music',
  ],
  summary:
    'Creative and technology-oriented professional with experience across Catholic youth ministry, music education, media production and digital innovation. Combines project leadership and team coordination with a foundation in sound engineering, music and agentic development. Experienced in supporting ministry initiatives, coordinating people and programmes, and exploring technology-led approaches to creative education. Interested in contributing these skills to faith-centred media, communication and storytelling.',
};

export const WORKS: WorkItem[] = [
  {
    id: 'revealed-lyrical',
    youtubeId: 'HfCIpEtR-84',
    title: 'Revealed 2025 — Theme Song',
    subtitle: 'Northeast Campus Meet · Official Lyrical Video',
    category: 'Motion Graphics',
    pillar: 'design',
    year: '2025',
    credit: 'Jesus Youth Campus Ministry India',
    roleLabel: 'Motion Graphics',
  },
  {
    id: 'revealed-aftermovie',
    youtubeId: 'MUKr4YCFdEU',
    title: 'Revealed 2025 — Aftermovie',
    subtitle: 'Northeast Campus Meet · Event Film',
    category: 'Edits',
    pillar: 'creatives',
    year: '2025',
    credit: 'Jesus Youth Campus Ministry India',
    roleLabel: 'Editor',
  },
  {
    id: 'st-pauls-doc',
    youtubeId: 'S43AFhB8NTU',
    title: "St. Paul's College Documentary",
    subtitle: 'Kalamassery · NAAC Visit 2021 Feature',
    category: 'Direction',
    pillar: 'creatives',
    year: '2021',
    credit: "St. Paul's College, Kalamassery",
    roleLabel: 'Director',
  },
  {
    id: '12th-man-find',
    youtubeId: 'i2cxkMUYIYc',
    title: '12th MAN Title Song — "Find"',
    subtitle: 'Mohanlal · Jeethu Joseph · Music by Anil Johnson',
    category: 'Audio Recording Assist',
    pillar: 'music',
    year: '2022',
    credit: 'Aashirvad Cinemas',
    roleLabel: 'Feature Film Audio',
  },
  {
    id: 'dhoore-mv',
    youtubeId: 'u07M5-qJp6E',
    title: 'Dhoore — Music Video',
    subtitle: 'KS Harisankar · Nithya Mammen · Nithin K Cheriyan',
    category: 'Audio Recording Assist',
    pillar: 'music',
    year: '2022',
    credit: 'Manorama Music Songs',
    roleLabel: 'Studio Recording',
  },
  {
    id: 'cake-short-film',
    youtubeId: 'PoTjRhk30_o',
    title: 'CAKE — Christmas Short Film',
    subtitle: 'Jeo Baby · Saritha Kukku · Sagar Sathyan',
    category: 'Audio Recording Assist',
    pillar: 'music',
    year: '2021',
    credit: 'Joy Movie Productions',
    roleLabel: 'Short Film Audio',
  },
  {
    id: 'sister-rani-maria',
    youtubeId: 'j6wqvdhzCSM',
    title: 'Sister Rani Maria',
    subtitle: 'A Story of Forgiveness · Background Score',
    category: 'Music Score Recording',
    pillar: 'music',
    year: '2022',
    credit: 'Atmadarshan TV',
    roleLabel: 'Score Recording',
  },
  {
    id: 'aani-short-film',
    youtubeId: '8YpSD_dRq4I',
    title: 'ആണി (Aani) — Short Film',
    subtitle: 'Malayalam Short Film · Dir. Ayjo Antony Joseph',
    category: 'Sound Design',
    pillar: 'music',
    year: '2022',
    credit: "Ayjo's Nova Official",
    roleLabel: 'Sound Design',
  },
];

export const EDUCATION = [
  {
    degree: 'Master of Vocation in Mobile Phone Application Development',
    short: 'M.Voc · Mobile App Development',
    institution: 'Cochin University of Science and Technology (CUSAT)',
    period: '2022 – 2024',
    highlights: ['First Class with Distinction', 'University 1st Rank', 'CGPA 8.55'],
    badge: 'Rank 01',
  },
  {
    degree: 'Bachelor of Science in Computer Science',
    short: 'B.Sc · Computer Science',
    institution: "Mahatma Gandhi University, St. Paul's College, Kalamassery",
    period: '2018 – 2021',
    highlights: ['Grade A+', 'CCPA 8.87'],
    badge: 'Grade A+',
  },
];

export const EXPERIENCE = [
  {
    role: 'Head of Projects & Innovations',
    org: 'String Heads Music · Full-time',
    location: 'Kochi, Kerala, India',
    period: 'Jun 2026 – Present',
    pillar: 'tech',
    points: [
      'Lead projects and innovation initiatives at the intersection of music, technology and creative education.',
      'Drive the development of technology-enabled solutions, from concept development and prototyping through implementation.',
      'Coordinate teams and stakeholders to translate creative ideas into structured, deliverable projects.',
      'Explore digital tools and emerging technologies to strengthen music education and creative workflows.',
    ],
  },
  {
    role: 'Project Manager',
    org: 'String Heads Music · Full-time',
    location: 'Kochi, Kerala, India',
    period: 'Oct 2025 – May 2026',
    pillar: 'music',
    points: [
      'Managed music education projects, coordinating planning, execution and delivery across teams and partner institutions.',
      'Oversaw technical, creative and operational requirements for music programmes and events.',
      'Supported digital initiatives through UI/UX design, technology integration and process development.',
      'Facilitated collaboration among internal teams, educators, schools and external stakeholders.',
    ],
  },
  {
    role: 'International Fulltimer',
    org: 'Jesus Youth International',
    location: 'International / India',
    period: 'Jul 2024 – Jun 2025',
    pillar: 'faith',
    points: [
      'Coordinated youth ministry initiatives and grassroots music and media activities.',
      'Managed international projects and supported the development of IT- and media-based programmes.',
      'Mentored individuals in leadership, creativity and community-building.',
    ],
  },
  {
    role: 'UI/UX Designer Intern',
    org: 'Algorithma',
    location: 'Kochi, Kerala',
    period: 'Dec 2023 – Apr 2024',
    pillar: 'design',
    points: [
      'Identified user pain points and designed an improved onboarding flow for a FinTech product.',
      'Created interactive prototypes in Figma and collaborated with developers.',
    ],
  },
  {
    role: 'App Development Intern',
    org: 'Learnheros',
    location: 'Kochi, Kerala',
    period: '2023',
    pillar: 'tech',
    points: [
      'Redesigned a bidding application interface in Figma and developed prototypes.',
      'Contributed to feature development for an Android application.',
    ],
  },
  {
    role: 'Trainee Sound Engineer',
    org: "Freddy's Audio Video Garage",
    location: 'Kochi, Kerala',
    period: 'Oct 2021 – Mar 2022',
    pillar: 'music',
    points: [
      'Assisted with independent music and film productions.',
      'Supported audio recording, editing and mixing.',
    ],
  },
];

export const LEADERSHIP = [
  {
    role: 'Coordinator – Zonal Music Ministry',
    org: 'Jesus Youth International',
    period: 'Aug 2025 – Present',
    detail: 'Lead zonal-level music initiatives and coordinate events, musicians and teams.',
  },
  {
    role: 'Service Team Member – Zonal Music Ministry',
    org: 'Jesus Youth International',
    period: 'Oct 2022 – Aug 2025',
    detail: 'Mentored musicians, encouraged leadership and supported community-building through music ministry.',
  },
  {
    role: 'Under Officer – National Cadet Corps (NCC)',
    org: 'National Cadet Corps',
    period: '2018 – 2021',
    detail: 'Completed basic military training and participated in RDC-IGC and EBSB camps.',
  },
  {
    role: 'Scout – Bharat Scouts and Guides',
    org: 'Bharat Scouts and Guides',
    period: '2013 – 2017',
    detail: 'Received the Rajya Puraskar award in recognition of service and leadership.',
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'Individual Champion – Music (SARGAM 2024)',
    subtitle: 'SARGAM University Arts Festival',
    year: '2024',
  },
  {
    title: 'Second Runner-up – Pauline Star',
    subtitle: "Best Outgoing Student, St. Paul's College",
    year: '2021',
  },
  {
    title: 'Excellent Performance',
    subtitle: 'National Cadet Corps (NCC)',
    year: '2019–2020',
  },
];

export const PUBLICATION = {
  title:
    'Research on DNN Methods in Music Source Separation Tools with Emphasis on Spleeter',
  journal: 'International Research Journal on Advanced Science Hub',
  date: 'June 2021',
};

export const SKILLS = [
  {
    group: 'Project & People',
    items: [
      'Project Coordination',
      'Team Leadership',
      'Stakeholder Communication',
      'Event Coordination',
      'Strategic Planning',
    ],
  },
  {
    group: 'Media & Music',
    items: [
      'Sound Engineering',
      'Audio Recording, Editing & Mixing',
      'Music Performance',
      'Music Production',
    ],
  },
  {
    group: 'Technology & Design',
    items: [
      'Agentic Development',
      'UI/UX Design',
      'Figma',
      'Rapid Prototyping',
    ],
  },
  {
    group: 'Professional',
    items: [
      'Communication',
      'Public Speaking',
      'Problem-Solving',
      'Creativity',
      'Multitasking',
    ],
  },
];

export interface ReelItem {
  id: string;
  label: string;
  title: string;
  url: string;
}

export const FAITH_INITIATIVE: {
  title: string;
  category: string;
  description: string;
  reels: ReelItem[];
} = {
  title: 'Musical Gathering',
  category: 'Music Ministry Outreach',
  description:
    'A music ministry outreach program that aims to create spaces for musicians to come together, celebrate Christ through music, and journey to find their purpose and call to share their talent.',
  reels: [
    {
      id: 'DXOiM7rEUs0',
      label: 'Reel 01',
      title: 'Musical Gathering — Session I',
      url: 'https://www.instagram.com/reel/DXOiM7rEUs0/',
    },
    {
      id: 'DZDwfe4TS0-',
      label: 'Reel 02',
      title: 'Musical Gathering — Session II',
      url: 'https://www.instagram.com/reel/DZDwfe4TS0-/',
    },
    {
      id: 'DbAkk1ut3G4',
      label: 'Reel 03',
      title: 'Musical Gathering — Session III',
      url: 'https://www.instagram.com/reel/DbAkk1ut3G4/',
    },
  ],
};

export const STATIONS: StationMeta[] = [
  {
    index: 0,
    code: '00',
    id: 'origin',
    name: 'Louis Ansal',
    eyebrow: 'Child of God',
    tagline: 'Five worlds beneath the surface.',
    shortDescription: 'Creative technologist, musician, designer, and storyteller.',
    description:
      'Hovering above the midnight sea before diving deep into five abyssal stations—Faith, Music, Tech, Design, and Creatives.',
    quote: 'Where devotion, rhythm, and silicon meet.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Faith', 'Music', 'Tech', 'Design', 'Creatives'],
    metaLabel: 'Portal',
    isPillar: false,
    t: 0,
    // ABOVE THE SEA (water surface is at y = 0)
    monumentPos: [2.8, 2.35, 0],
    cameraPos: [-2.6, 2.9, 13.8],
    lookAt: [1.3, 1.9, 0],
    cardSide: 'left',
  },
  {
    index: 1,
    code: '01',
    id: 'faith',
    name: 'Faith',
    eyebrow: 'Roots',
    tagline: 'Anchored in the eternal.',
    shortDescription: 'Theology of the Body, Catholic Apologetics, Music Ministry and Youth Ministry.',
    description:
      'Rooted in Catholic faith and formed within Jesus Youth—exploring Catholic Apologetics, Theology of the Body, and leading grassroots music and youth ministry across borders.',
    quote: 'Beauty is a quiet window into the sacred.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Jesus Youth', 'Music Ministry', 'Catholic Apologetics', 'Theology of the Body'],
    metaLabel: 'Ministry & Mission',
    isPillar: true,
    t: 1 / 6,
    // DEEP PLUNGE: Straight into the dark deep below sea-surface visibility
    monumentPos: [-26.6, -58.0, -54],
    cameraPos: [-18.2, -56.6, -40.5],
    lookAt: [-23.8, -57.8, -54],
    cardSide: 'right',
  },
  {
    index: 2,
    code: '02',
    id: 'music',
    name: 'Music',
    eyebrow: 'Passion',
    tagline: 'Resonance, rhythm & signal.',
    shortDescription: 'Drummer, Sound Engineer, Music Producer, and Live Performer.',
    description:
      'Drummer, Sound Engineer, Music Producer, and Live Performer.',
    quote: 'Every silence holds the shape of the next beat.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Drummer', 'Sound Engineer', 'Music Producer', 'Performer'],
    metaLabel: 'University Arts Fest SARGAM 2024 Champion',
    isPillar: true,
    t: 2 / 6,
    // DEEP MIDNIGHT ZONE: Sweeps wide RIGHT & deeper down
    monumentPos: [30.6, -82.0, -108],
    cameraPos: [22.2, -80.2, -94.5],
    lookAt: [27.9, -81.7, -108],
    cardSide: 'left',
  },
  {
    index: 3,
    code: '03',
    id: 'tech',
    name: 'Tech',
    eyebrow: 'Studies',
    tagline: 'Systems that think & sing.',
    shortDescription: 'AI Agentic Developer, University 1st Rank Holder, and Creative Technologist.',
    description:
      'Creative technologist and AI agentic developer focused on frontend craft and rapid prototyping. University 1st Rank in Mobile App Development and published DNN audio-separation researcher.',
    quote: 'Code is just another instrument for wonder.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Creative Technology', 'AI Agentic Developer', 'Frontend', 'Rapid Prototyping'],
    metaLabel: 'CUSAT 1st Rank',
    isPillar: true,
    t: 3 / 6,
    // DEEP ABYSSAL RIDGE: Banks LEFT, rises slightly while staying deep in the dark
    monumentPos: [-18.6, -68.0, -162],
    cameraPos: [-10.2, -66.6, -148.5],
    lookAt: [-15.9, -67.8, -162],
    cardSide: 'right',
  },
  {
    index: 4,
    code: '04',
    id: 'design',
    name: 'Design',
    eyebrow: 'Vision',
    tagline: 'Form, feeling & motion.',
    shortDescription: 'UI/UX Design, Graphic Design, and Motion Design.',
    description:
      'Crafting expressive interfaces, editorial graphics, and kinetic motion systems—from FinTech onboarding flows and bidding app redesigns to lyrical motion pieces.',
    quote: 'Structure sets emotion free to linger.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['UI/UX', 'Graphic Design', 'Motion Graphics'],
    metaLabel: 'Product & Motion',
    isPillar: true,
    t: 4 / 6,
    // ABYSSAL TRENCH: Drifts far LEFT & very deep
    monumentPos: [-31.4, -98.0, -216],
    cameraPos: [-39.6, -96.2, -202.5],
    lookAt: [-34.0, -97.7, -216],
    cardSide: 'left',
  },
  {
    index: 5,
    code: '05',
    id: 'creatives',
    name: 'Creatives',
    eyebrow: 'Purpose',
    tagline: 'Frames in motion.',
    shortDescription: 'Direction, Editing, and Cinematography.',
    description:
      'Directing documentaries, shaping rhythmic aftermovies, and exploring evocative cinematography—capturing raw human stories with clarity and momentum.',
    quote: 'Like a storm of light where you are always welcome.',
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Direction', 'Editing', 'Cinematography'],
    metaLabel: 'Film & Storytelling',
    isPillar: true,
    t: 5 / 6,
    // DEEP SEAMOUNT: Sweeps wide RIGHT in the midnight zone
    monumentPos: [19.4, -76.0, -270],
    cameraPos: [27.8, -74.5, -256.5],
    lookAt: [22.1, -75.8, -270],
    cardSide: 'right',
  },
  {
    index: 6,
    code: '06',
    id: 'archive',
    name: 'Archive & CV',
    eyebrow: "Let's Connect",
    tagline: 'The journey & next chapter.',
    shortDescription: 'Works Archive, Curriculum Vitae, and Contact.',
    description:
      'Browse the complete filterable archive of 8 works, inspect full education, experience, leadership, skills, and published research—or reach out to collaborate.',
    quote: "Let's build something resonant together.",
    accentHex: '#c084fc',
    secondaryHex: '#38bdf8',
    glowRgba: 'rgba(168, 85, 247, 0.28)',
    tags: ['Full CV', '8 Works', 'Research', 'Connect'],
    metaLabel: 'Open to Collaborate',
    isPillar: false,
    t: 1,
    // HADAL DEEP SANCTUARY: Deepest station at y = -108
    monumentPos: [10.4, -108.0, -324],
    cameraPos: [2.4, -106.4, -310.0],
    lookAt: [7.9, -107.8, -324],
    cardSide: 'left',
  },
];

export const getYouTubeThumb = (youtubeId: string) =>
  `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
