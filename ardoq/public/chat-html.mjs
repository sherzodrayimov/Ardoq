import { parseDocument } from './vendor/html-parser.mjs';

const months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
const has = (node, name) => node.attribs?.class?.split(/\s+/).includes(name);
function find(node, condition) {
  if (condition(node)) return node;
  for (const child of node.children || []) {
    const found = find(child, condition);
    if (found) return found;
  }
}
function text(node) {
  if (!node || ['script','style'].includes(node.name)) return '';
  if (node.type === 'text') return node.data;
  if (node.name === 'br') return '\n';
  return (node.children || []).map(text).join('');
}
function dateValue(raw = '') {
  let match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{2}:\d{2}:\d{2})(?:\s+(?:UTC)?([+-]\d{2}:?\d{2}))?/.exec(raw);
  if (match) {
    const [, d,m,y,clock,zone] = match;
    return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}T${clock}${zone || '+05:00'}`;
  }
  match = /^(\d{1,2}) ([a-z]+) (\d{4}),? (\d{2}:\d{2}:\d{2})$/i.exec(raw);
  if (match) {
    const [,d,m,y,clock] = match;
    const index = months.indexOf(m.toLowerCase());
    if (index >= 0) return `${y}-${String(index+1).padStart(2,'0')}-${d.padStart(2,'0')}T${clock}+05:00`;
  }
  return '';
}

// Parse markup as data. No scripts, event handlers or external assets are executed.
export function readHtmlChat(source) {
  const document = parseDocument(source);
  const messages = [];
  let sender = '';
  function visit(node) {
    if (has(node,'message')) {
      if (!has(node,'default')) { sender = ''; return; }
      const name = find(node, item => has(item,'from_name'));
      if (name) sender = text(name).trim();
      else if (!has(node,'joined')) sender = '';
      const date = find(node, item => has(item,'date'));
      const body = find(node, item => has(item,'body'));
      const content = (body?.children || []).filter(item => has(item,'text')).map(text).join('\n').trim();
      messages.push({ type:'message', id:node.attribs?.id, from:sender, text:content,
        date:dateValue(date?.attribs?.title) });
      return;
    }
    for (const child of node.children || []) visit(child);
  }
  visit(document);
  if (!messages.length) throw new Error('HTML faylda Telegram xabarlari topilmadi. messages.html faylini tanla.');
  const title = find(document, item => has(item,'page_header'));
  const name = title && find(title, item => has(item,'name'));
  return { name: text(name).trim() || 'HTML suhbat', messages };
}
