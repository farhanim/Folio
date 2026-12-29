export interface CaseSection {
  id: string;
  label: string;
}

/** Reads the <Section> tags of a case study, so its index is in the HTML without JavaScript. */
export function sectionsOf(body = ''): CaseSection[] {
  return [...body.matchAll(/<Section\s([^>]*)>/g)].map(([tag, attributes = '']) => {
    const read = (name: string) => new RegExp(`\\b${name}="([^"]+)"`).exec(attributes)?.[1];
    const id = read('id');
    const label = read('label');
    if (!id || !label) throw new Error(`Case study section needs id and label: ${tag}`);
    return { id, label };
  });
}
