/* Single source of truth for the eleven Deans developments.
   Every figure here is carried over from the approved v2 design and the client
   brief — nothing is invented. Coordinates are Google Maps pins (looked up Dec 2026), to be
   confirmed by the client. Two are NOT reliable: 'apartments' matched a listing named "Town Deans
   Apartments", and 'medicine-center' was not found, so it keeps an approximate Hayatabad point. */

export type ProjectStatus = 'done' | 'run';

export type Project = {
  slug: string;
  name: string;
  city: 'Peshawar' | 'Islamabad' | 'Karachi';
  location: string;
  status: ProjectStatus;
  statusLabel: string;
  kind: string;
  image: string;
  lat: number;
  lng: number;
};

export const PROJECTS: Project[] = [
  { slug: 'nasir-mansion', name: 'Nasir Mansion', city: 'Peshawar', location: 'Railway Road No. 2, Peshawar Cantt',
    status: 'done', statusLabel: 'Completed · 1971', kind: 'Where it began — 60,000 sq ft, 48 shops, 43 offices and the group’s first name on a façade.',
    image: '/img/projects/nasir-mansion.jpg', lat: 34.0072949, lng: 71.5593604 },
  { slug: 'shahab-flats', name: 'Shahab Flats', city: 'Peshawar', location: 'Kohat Road, Peshawar',
    status: 'done', statusLabel: 'Completed · 1982', kind: '42 apartments across a multi-tower complex — the move into housing.',
    image: '/img/projects/shahab-flats.jpg', lat: 33.983619, lng: 71.562998 },
  { slug: 'trade-centre', name: 'Deans Trade Centre', city: 'Peshawar', location: 'Peshawar Cantt',
    status: 'done', statusLabel: 'Completed', kind: 'Retail & corporate landmark.',
    image: '/img/projects/deans-trade-centre.jpg', lat: 34.0008149, lng: 71.5454357 },
  { slug: 'shopping-mall', name: 'Deans Shopping Mall', city: 'Karachi', location: 'Main Tariq Road, Karachi',
    status: 'done', statusLabel: 'Completed · 2004', kind: '350 retail units — and a national footprint.',
    image: '/img/projects/deans-shopping-mall.jpg', lat: 24.8759041, lng: 67.0628052 },
  { slug: 'heights', name: 'Deans Heights', city: 'Peshawar', location: 'Hayatabad, Peshawar',
    status: 'run', statusLabel: 'In hand', kind: 'Five residential blocks.',
    image: '/img/projects/deans-heights.jpg', lat: 33.9693789, lng: 71.4371385 },
  { slug: 'complex', name: 'Deans Complex', city: 'Peshawar', location: 'University Road, Peshawar',
    status: 'run', statusLabel: 'In hand', kind: 'Three-block residences.',
    image: '/img/projects/deans-complex.jpg', lat: 33.995825, lng: 71.4659744 },
  { slug: 'apartments', name: 'Deans Apartments', city: 'Peshawar', location: 'Old Bara Road, University Town, Peshawar',
    status: 'run', statusLabel: 'In hand', kind: 'Residences.',
    image: '/img/projects/deans-apartments.jpg', lat: 33.9945961, lng: 71.5039952 },
  { slug: 'medicine-center', name: 'Deans Medicine Center', city: 'Peshawar', location: 'Phase 4, Hayatabad, Peshawar',
    status: 'run', statusLabel: 'In hand', kind: 'Medical & commercial plaza.',
    image: '/img/projects/deans-medicine-centre.jpg', lat: 33.988, lng: 71.47 },
  { slug: 'apartments-one', name: 'Deans Apartments One', city: 'Islamabad', location: 'Sector G-11/3, Islamabad',
    status: 'run', statusLabel: 'In hand', kind: 'Premium residences.',
    image: '/img/projects/deans-apartments-one.jpg', lat: 33.6769598, lng: 73.0031285 },
  { slug: 'commercial-center', name: 'Deans Commercial Center', city: 'Peshawar', location: 'Ashraf Road, Peshawar',
    status: 'run', statusLabel: 'In hand · 2026', kind: 'Commercial — offices & retail.',
    image: '/img/projects/deans-commercial-centre.jpg', lat: 34.0111257, lng: 71.5739893 },
  { slug: 'arcade', name: 'Deans Arcade', city: 'Islamabad', location: 'Sector I-16, Islamabad',
    status: 'run', statusLabel: 'In hand · 2026', kind: 'Commercial.',
    image: '/img/projects/deans-arcade.jpg', lat: 33.5967971, lng: 72.9392037 },
];

export const projectHref = (slug: string) => `/developments#prj-${slug}`;

/* ---------------------------------------------------------------- hero slides */
export type HeroSlide = {
  slug: string;
  eyebrow: string;
  title: [string, string];
  body: string;
  image: string;
};

export const HERO_SLIDES: HeroSlide[] = [
  { slug: 'trade-centre', eyebrow: 'Peshawar Cantt · Delivered', title: ['Deans', 'Trade Centre'],
    body: '1.8 million sq ft on 57 kanals — 3,200 shops and offices, 42 escalators and a 1 MW rooftop solar plant. Built 2001–2007, and still the address Peshawar trades from.',
    image: '/img/projects/deans-trade-centre.jpg' },
  { slug: 'heights', eyebrow: 'Hayatabad · In development', title: ['Deans', 'Heights'],
    body: 'Five blocks and 350 homes on 33 kanals beside Zarghoni Masjid — 935,000 sq ft of elevated living, with construction progress published every month.',
    image: '/img/projects/deans-heights.jpg' },
  { slug: 'shopping-mall', eyebrow: 'Tariq Road, Karachi · 2004', title: ['Deans', 'Shopping Mall'],
    body: '350 retail units on Main Tariq Road — the year Deans stopped being a Peshawar company and became a national one.',
    image: '/img/projects/deans-shopping-mall.jpg' },
  { slug: 'complex', eyebrow: 'University Road · In development', title: ['Deans', 'Complex'],
    body: 'Three blocks, 216 three-bedroom apartments and 700,000 sq ft on one of Peshawar’s most established addresses.',
    image: '/img/projects/deans-complex.jpg' },
  { slug: 'apartments-one', eyebrow: 'G-11/3, Islamabad · In development', title: ['Deans', 'Apartments One'],
    body: '97 apartments and two penthouses across 215,505 sq ft — premium residences in the capital.',
    image: '/img/projects/deans-apartments-one.jpg' },
  { slug: 'commercial-center', eyebrow: 'Ashraf Road · Opening 2026', title: ['Deans', 'Commercial Center'],
    body: '110 offices across eight floors above 49 ground and lower-ground shops.',
    image: '/img/projects/deans-commercial-centre.jpg' },
];

/* ---------------------------------------------------------------- 3D building explorer
   Text and figures; the 3D massing lives in lib/buildingModels.ts (keyed by slug).
   Third spec field = highlight the value (as in the Deans-development explorer). */
export type ViewerProject = {
  no: string; slug: string; name: string; kind: string; place: string;
  status: ProjectStatus; statusLabel: string; dim: string; specs: [string, string, boolean?][];
};

export const VIEWER_PROJECTS: ViewerProject[] = [
  { no: 'PRJ · 01', slug: 'heights', name: 'Deans Heights', kind: 'Five residential blocks', place: 'Hayatabad, Peshawar',
    status: 'run', statusLabel: 'In hand · date TBC', dim: '≈ 33 M',
    specs: [['Plot area', '33 Kanals', true], ['Covered area', '935,000 sq ft', true], ['Blocks', '5 (A–E)'],
      ['Apartments', '350'], ['Unit types', '2-bed & 3-bed'], ['Lifts', '13']] },
  { no: 'PRJ · 02', slug: 'complex', name: 'Deans Complex', kind: 'Three-block residential complex', place: 'University Road, Peshawar',
    status: 'run', statusLabel: 'In hand · date TBC', dim: '≈ 31 M',
    specs: [['Plot area', '9 Kanals', true], ['Covered area', '700,000 sq ft', true], ['Blocks', '3 (A, B, C)'],
      ['Apartments', '216'], ['Unit types', '3-bed 1,750 / 1,550 sq ft', true], ['Lifts', '6']] },
  { no: 'PRJ · 03', slug: 'trade-centre', name: 'Deans Trade Centre', kind: 'Retail & corporate landmark', place: 'Peshawar Cantt',
    status: 'done', statusLabel: 'Delivered', dim: '≈ 60 M',
    specs: [['Plot area', '57 Kanals', true], ['Covered area', '1.80 M sq ft', true], ['Retail & offices', '3,200'],
      ['Built', '2001–2007'], ['Escalators / lifts', '42 / 7'], ['Solar', '1 MW rooftop']] },
  { no: 'PRJ · 04', slug: 'apartments-one', name: 'Deans Apartments One', kind: 'Premium residences', place: 'Sector G-11/3, Islamabad',
    status: 'run', statusLabel: 'In hand · date TBC', dim: '≈ 28 M',
    specs: [['Plot area', '8 Kanals', true], ['Total covered', '215,505 sq ft', true], ['Apartments', '97 + 2 penthouses'],
      ['Unit types', '2-bed 1,935 / 3-bed 2,200–2,400 sq ft', true], ['Lifts', '2 passenger + 1 cargo']] },
  { no: 'PRJ · 05', slug: 'medicine-center', name: 'Deans Medicine Center', kind: 'Medical & commercial plaza', place: 'Phase 4, Hayatabad',
    status: 'run', statusLabel: 'In hand · date TBC', dim: '≈ 22 M',
    specs: [['Plot area', '1 Kanal', true], ['Shops', '24 · ground & lower ground'], ['Clinics', '18 · 1st & 2nd floor'],
      ['Lifts', '1 passenger + 1 car'], ['Opposite', 'Hayatabad Medical Complex']] },
];
