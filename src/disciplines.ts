// The filter styles in WorkList.astro list these too. Change both together.
export const disciplines = ['product', 'brand', 'communication'] as const;
export type Discipline = (typeof disciplines)[number];
