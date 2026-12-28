const HEADING_REGEX = /^#{1,6}\s+(.+)$/;

export interface Section {
  /** Título de la sección, o "" si el texto no tiene títulos */
  section: string;
  /** Título (como línea Markdown) y contenido */
  text: string;
}

export function splitByHeadings(markdown: string): Section[] {
  const sections: { section: string; lines: string[] }[] = [
    { section: "", lines: [] },
  ];

  for (const line of markdown.split("\n")) {
    const heading = line.match(HEADING_REGEX);
    if (heading) sections.push({ section: heading[1].trim(), lines: [] });
    sections[sections.length - 1].lines.push(line);
  }

  return (
    sections
      // Un título sin contenido debajo no da un chunk
      .filter(({ lines }) =>
        lines.some((line) => line.trim() && !HEADING_REGEX.test(line)),
      )
      .map(({ section, lines }) => ({
        section,
        text: lines.join("\n").trim(),
      }))
  );
}
