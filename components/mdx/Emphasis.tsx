// Some lesson examples are aligned plain text, and quiz strings bypass MDX.
// Only paired markers count. A leading * can indicate an ungrammatical form.
const paired = /(\*\*[^*\n]+\*\*|(?<!\*)\*(?!\s)[^*\n]*?[^*\s]\*(?![\p{L}\d*]))/gu;

export function plainAnswer(value: string) {
  return value.replace(paired, token => token.replaceAll('*', ''));
}

const symbols: Record<string, string> = {
  rarr: '→', larr: '←', darr: '↓', uarr: '↑', times: '×', lt: '<', gt: '>', oslash: 'ø',
};

export default function Emphasis({ text }: { text: string }) {
  return text.replace(/&([a-z]+);/g, (entity, name) => symbols[name] ?? entity)
    .replaceAll('\\*', '*').split(paired).map((part, i) => {
    if (i % 2 === 0) return part;
    return part.startsWith('**')
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : <em key={i}>{part.slice(1, -1)}</em>;
  });
}
