// About page facts, copied from the previous site (branch `main`). Newest first.
export interface Entry {
  year: string;
  role: string;
  place: string;
  /** Add the organisation's site to turn its name into a link. */
  href?: string;
}

export const experience: Entry[] = [
  { year: '2025 – now', role: 'UX designer', place: 'Nikel' },
  { year: '2021 – now', role: 'Founder', place: 'Twonity' },
  { year: '2023 – 2025', role: 'Interaction designer', place: 'eFishery' },
  { year: '2021 – 2023', role: 'UI designer', place: 'Fazz' },
  { year: '2018 – 2021', role: 'Interaction designer', place: 'Warung Pintar' },
  { year: '2017 – 2018', role: 'Web designer', place: 'Immobi' },
];

export const education: Entry[] = [
  { year: '2023', role: 'Bachelor of Computer Engineering', place: 'Universitas Nasional' },
];

export const recognition: Entry[] = [
  { year: '2024', role: 'Best Product Design Employee', place: 'eFishery' },
  { year: '2023', role: 'UI/UX mentor, Kampus Merdeka', place: 'MyEduSolve' },
  { year: '2023', role: 'Adobe Certified Professional, Illustrator', place: 'Adobe' },
  { year: '2017', role: 'Adobe Certified Associate, Photoshop CS6', place: 'Adobe' },
];
