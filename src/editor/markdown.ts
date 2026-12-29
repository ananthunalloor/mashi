/** Code is literal text. Do not change it. */
const CODE = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/;

/**
 * The editor writes some characters as codes, such as "&lt;" or "snake\_case".
 * Change them back where Markdown still reads the same, so that search, previews
 * and shared text show what the user typed.
 */
export function cleanMarkdown(markdown: string): string {
  return markdown
    .split(CODE)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part
            .replace(/(?<=[\p{L}\p{N}])\\_(?=[\p{L}\p{N}])/gu, "_")
            .replace(/&lt;(?![a-zA-Z/!?])/g, "<") // "<a" could become HTML
            .replace(/(?<!^[ \t]*)&gt;/gm, ">") // at line start, ">" is a quote
            .replace(/&amp;(?!#?\w+;)/g, "&"),
    )
    .join("")
    .replace(/^\n+|\n+$/g, ""); // empty lines at the start and end
}
