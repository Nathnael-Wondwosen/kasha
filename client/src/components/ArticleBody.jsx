/**
 * Renders an article body written in the admin editor's light formatting:
 *   blank line   → new paragraph
 *   "## Heading" → subheading
 *   "- item"     → bullet list (consecutive lines)
 *   "1. item"    → numbered list
 *   "> text"     → highlighted quote / note
 * Output is React elements only (no raw HTML), so article text can never inject markup.
 */
export function parseArticle(body = '') {
  const blocks = [];
  const lines = String(body).replace(/\r\n/g, '\n').split('\n');
  let para = [];
  let list = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      flushPara();
      const type = bullet ? 'ul' : 'ol';
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((bullet || numbered)[1]);
      continue;
    }
    flushList();
    if (line.startsWith('## ') || line.startsWith('### ')) {
      flushPara();
      blocks.push({ type: 'h', text: line.replace(/^#+\s+/, '') });
    } else if (line.startsWith('> ')) {
      flushPara();
      blocks.push({ type: 'quote', text: line.slice(2) });
    } else {
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

export default function ArticleBody({ body, className = '' }) {
  const blocks = parseArticle(body);
  return (
    <div className={`text-[17px] leading-[1.8] text-slate-700 ${className}`}>
      {blocks.map((b, i) => {
        if (b.type === 'h') {
          return (
            <h2 key={i} className="mb-4 mt-12 text-2xl font-extrabold tracking-tight text-navy-900 first:mt-0">
              {b.text}
            </h2>
          );
        }
        if (b.type === 'quote') {
          return (
            <blockquote
              key={i}
              className="my-8 rounded-r-2xl border-l-4 border-royal-500 bg-royal-50/60 px-6 py-4 text-base font-medium leading-relaxed text-navy-900 first:mt-0"
            >
              {b.text}
            </blockquote>
          );
        }
        if (b.type === 'ul' || b.type === 'ol') {
          const List = b.type;
          return (
            <List
              key={i}
              className={`my-6 space-y-2.5 pl-6 ${b.type === 'ul' ? 'list-disc marker:text-royal-500' : 'list-decimal marker:font-semibold marker:text-royal-600'}`}
            >
              {b.items.map((item, j) => (
                <li key={j} className="pl-1.5">
                  {item}
                </li>
              ))}
            </List>
          );
        }
        return (
          <p key={i} className="text-justify-prose my-6 first:mt-0">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}
