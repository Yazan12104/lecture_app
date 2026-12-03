export type LibrarySubject = {
  id: string;
  title: string;
  iconKey: string;
  progress: number;
  access: 'open' | 'partial';
};

export const mySubjects: LibrarySubject[] = [
  {
    id: 'psych-1',
    title: 'علم النفس العام',
    iconKey: 'brain',
    progress: 0.62,
    access: 'open',
  },
  {
    id: 'psych-3',
    title: 'علم النفس الفسيولوجي',
    iconKey: 'pulse',
    progress: 0.28,
    access: 'open',
  },
  {
    id: 'psych-2',
    title: 'علم النفس الاجتماعي',
    iconKey: 'people',
    progress: 0.1,
    access: 'partial',
  },
];
