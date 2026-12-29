// Personal details used by the shell. Copied from the previous site (branch `main`).
export const site = {
  wordmark: 'hans',
  fullName: 'Farhan Ikhsan Maulidan',
  email: 'farhanorscops@gmail.com',
  bio: [
    { lead: 'I’m Hans, a product designer based in Bogor, Indonesia.', rest: 'I turn interaction design into code.' },
    {
      lead: '',
      rest: 'Over the past 9+ years I’ve led design in retail, fintech and aquaculture at Warung Pintar, Fazz, eFishery and now Nikel. On the side I run Twonity, a small design and development studio.',
    },
  ],
};

export type Section = 'work' | 'playground' | 'about';

export const primaryNav: { id: Section; href: string }[] = [
  { id: 'work', href: '/#work' },
  { id: 'playground', href: '/#playground' },
  { id: 'about', href: '/about' },
];

/** A null href renders as a visible TODO until Hans supplies the link. */
export const externalLinks: { label: string; href: string | null }[] = [
  { label: 'linkedin', href: 'https://linkedin.com/in/farhanikhsanmaulidan' },
  { label: 'instagram', href: null },
  {
    label: 'resume',
    href: 'https://drive.google.com/file/d/1TzTitPqrE28xl__0q5sH_yt5omj5WM5L/view?usp=sharing',
  },
];
