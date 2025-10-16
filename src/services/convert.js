import { remark } from 'remark';
import remarkHtml from 'remark-html';
import yaml from 'js-yaml';
import sharp from 'sharp';

import {
  mediaTypeOf,
  isImageType,
  isTextLike,
} from '../model/types.js';

async function mdToHtml(buffer) {
  const str = buffer.toString('utf8');
  const file = await remark().use(remarkHtml).process(str);
  return Buffer.from(String(file));
}

function stripHtmlToText(buffer) {
  const html = buffer.toString('utf8');
  const text = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                   .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                   .replace(/<[^>]+>/g, '')
                   .replace(/&nbsp;/g, ' ')
                   .replace(/&lt;/g, '<')
                   .replace(/&gt;/g, '>')
                   .replace(/&amp;/g, '&')
                   .trim();
  return Buffer.from(text, 'utf8');
}

function csvToJson(buffer) {
  const lines = buffer.toString('utf8').split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return Buffer.from('[]', 'utf8');
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',');
    const obj = {};
    headers.forEach((h, i) => (obj[h] = cols[i] ?? ''));
    return obj;
  });
  return Buffer.from(JSON.stringify(rows, null, 2), 'utf8');
}

function jsonToCsv(buffer) {
  const data = JSON.parse(buffer.toString('utf8'));
  if (!Array.isArray(data) || data.length === 0) return Buffer.from('', 'utf8');
  const headers = Array.from(
    data.reduce((set, row) => {
      Object.keys(row || {}).forEach((k) => set.add(k));
      return set;
    }, new Set())
  );
  const headerLine = headers.join(',');
  const lines = data.map((row) => headers.map((h) => (row?.[h] ?? '')).join(','));
  return Buffer.from([headerLine, ...lines].join('\n'), 'utf8');
}

/** Perform a textual conversion. Returns { data:Buffer, type:string } */
export async function convertText({ fromType, toType, data }) {
  const src = mediaTypeOf(fromType);
  const dst = mediaTypeOf(toType);

  if (src === dst) return { data, type: toType };

  // markdown → html / txt
  if (src === 'text/markdown' && dst === 'text/html') {
    return { data: await mdToHtml(data), type: 'text/html' };
  }
  if (src === 'text/markdown' && dst === 'text/plain') {
    const html = await mdToHtml(data);
    return { data: stripHtmlToText(html), type: 'text/plain' };
  }

  // html → txt
  if (src === 'text/html' && dst === 'text/plain') {
    return { data: stripHtmlToText(data), type: 'text/plain' };
  }

  // csv ↔ json
  if (src === 'text/csv' && dst === 'application/json') {
    return { data: csvToJson(data), type: 'application/json' };
  }
  if (src === 'application/json' && dst === 'text/csv') {
    return { data: jsonToCsv(data), type: 'text/csv' };
  }

  // json ↔ yaml
  if (src === 'application/json' && dst === 'application/yaml') {
    const obj = JSON.parse(data.toString('utf8'));
    return { data: Buffer.from(yaml.dump(obj), 'utf8'), type: 'application/yaml' };
  }
  if (src === 'application/yaml' && dst === 'application/json') {
    const obj = yaml.load(data.toString('utf8'));
    return { data: Buffer.from(JSON.stringify(obj, null, 2), 'utf8'), type: 'application/json' };
  }

  // json → txt (pretty)
  if (src === 'application/json' && dst === 'text/plain') {
    return { data: Buffer.from(JSON.stringify(JSON.parse(data.toString('utf8')), null, 2), 'utf8'), type: 'text/plain' };
  }

  // yaml → txt (as-is)
  if (src === 'application/yaml' && dst === 'text/plain') {
    return { data: Buffer.from(data.toString('utf8'), 'utf8'), type: 'text/plain' };
  }

  throw new Error('unsupported text conversion');
}

/** Convert image formats via sharp. Returns { data, type } */
export async function convertImage({ toType, data }) {
  const dst = mediaTypeOf(toType);
  const image = sharp(data, { failOn: 'none' });
  let out;
  switch (dst) {
    case 'image/png':
      out = await image.png().toBuffer();
      break;
    case 'image/jpeg':
      out = await image.jpeg().toBuffer();
      break;
    case 'image/webp':
      out = await image.webp().toBuffer();
      break;
    case 'image/gif':
      out = await image.gif().toBuffer();
      break;
    case 'image/avif':
      out = await image.avif().toBuffer();
      break;
    default:
      throw new Error('unsupported image conversion');
  }
  return { data: out, type: dst };
}

export async function convertData({ fromType, toType, data }) {
  if (!toType || mediaTypeOf(fromType) === mediaTypeOf(toType)) {
    return { data, type: mediaTypeOf(fromType) };
  }
  if (isImageType(fromType)) {
    return convertImage({ toType, data });
  }
  if (isTextLike(fromType)) {
    return convertText({ fromType, toType, data });
  }
  throw new Error('unsupported conversion');
}