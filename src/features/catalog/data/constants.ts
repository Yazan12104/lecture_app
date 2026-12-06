export type CatalogYear = {
  year: number;
  title: string;
};

export type CatalogHalf = {
  half: 1 | 2;
  title: string;
};

const yearNames = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة'];

export const catalogYears: CatalogYear[] = yearNames.map((name, index) => ({
  year: index + 1,
  title: `السنة ${name}`,
}));

export const catalogHalves: CatalogHalf[] = [
  { half: 1, title: 'الفصل الأول' },
  { half: 2, title: 'الفصل الثاني' },
];

export function yearTitle(year: number): string {
  const name = yearNames[year - 1];
  return name ? `السنة ${name}` : `السنة ${year}`;
}

export function halfTitle(half: number): string {
  return catalogHalves.find((item) => item.half === half)?.title ?? `الفصل ${half}`;
}
