import fs from 'fs/promises';
import { createServer } from 'http';
import path from 'path';
import finalhandler from 'finalhandler';
import serveStatic from 'serve-static';
import puppeteer from 'puppeteer';
import prettier from 'prettier';
import { load } from 'cheerio';
import type { AnyNode, Element as DomElement } from 'domhandler';
import { fileURLToPath } from 'url';
import { seedProducts } from '../src/data/products';
import type { Product } from '../src/types/product';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../build');

const DEFAULT_API_BASE = (process.env.PRERENDER_API_BASE || process.env.API_BASE || 'http://localhost:5000/api')
  .toString()
  .trim()
  .replace(/\/+$/, '');

const normaliseCategoryValue = (value?: string) => (value ?? '').toString().trim().toLowerCase();

const SUBCATEGORY_ALIASES: Record<string, string> = {
  '': 'all',
  all: 'all',
  'wedding rings': 'wedding',
  'wedding bands': 'wedding',
  'engagement rings': 'engagement',
  'promise rings': 'promise',
  'fashion rings': 'cocktail',
  'statement rings': 'cocktail',
  'cocktail rings': 'cocktail',
  'vintage rings': 'vintage',
  'diamond necklaces': 'diamond',
  'pendant necklaces': 'pendant',
  'chain necklaces': 'chains',
  chokers: 'statement',
  'statement necklaces': 'statement',
  'pearl necklaces': 'pearl',
  'stud earrings': 'studs',
  'hoop earrings': 'hoops',
  'drop earrings': 'drops',
  'chandelier earrings': 'chandelier',
  'vintage earrings': 'vintage',
  'chain bracelets': 'chains',
  'chain bracelet': 'chains',
  'bangle bracelets': 'bangles',
  'bangle sets': 'bangles',
  'charm bracelets': 'charm',
  'cuff bracelets': 'cuff',
  'pearl bracelets': 'pearl',
  'tennis bracelets': 'tennis',
};

const normaliseSubCategoryValue = (value?: string) => {
  const normalised = normaliseCategoryValue(value);
  if (!normalised) return 'all';
  return SUBCATEGORY_ALIASES[normalised] || normalised;
};

type CatalogEntry = {
  slug?: string;
  category: string;
  subCategory: string;
};

const toCatalogEntry = (product: Product): CatalogEntry => ({
  slug: product.slug,
  category: normaliseCategoryValue(product.category || ''),
  subCategory: normaliseSubCategoryValue(product.subCategory || ''),
});

const seedCatalogEntries = seedProducts.map(toCatalogEntry);

const mergeCatalogEntries = (base: CatalogEntry[], extra: CatalogEntry[]) => {
  const merged = new Map<string, CatalogEntry>();
  const upsert = (entry: CatalogEntry) => {
    const key = `${entry.category}::${entry.subCategory}::${entry.slug || ''}`;
    if (!merged.has(key)) {
      merged.set(key, entry);
    } else {
      merged.set(key, entry);
    }
  };

  base.forEach(upsert);
  extra.forEach(upsert);

  return Array.from(merged.values());
};

const fetchLiveCatalogEntries = async (): Promise<CatalogEntry[]> => {
  try {
    const response = await fetch(`${DEFAULT_API_BASE}/products`, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }

    const payload = await response.json();
    if (!Array.isArray(payload)) {
      throw new Error('payload is not an array');
    }

    return payload
      .map((raw) => {
        const category = normaliseCategoryValue((raw?.category as string) || '');
        const subCategory = normaliseSubCategoryValue(
          (raw?.subCategory as string) || (raw?.sub_category as string) || ''
        );
        const slugValue = typeof raw?.slug === 'string' ? raw.slug.trim() : '';
        return {
          slug: slugValue || undefined,
          category: category || 'misc',
          subCategory,
        } satisfies CatalogEntry;
      })
      .filter((entry) => Boolean(entry.category));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[prerender] Failed to fetch live products (${message}). Falling back to seeds.`);
    return [];
  }
};

const loadCatalogEntries = async (): Promise<CatalogEntry[]> => {
  const liveEntries = await fetchLiveCatalogEntries();
  if (!liveEntries.length) {
    return seedCatalogEntries;
  }

  return mergeCatalogEntries(seedCatalogEntries, liveEntries);
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildRoutes = (catalog: CatalogEntry[]) => {
  const baseRoutes = new Set<string>(['/', '/collections', '/wishlist', '/checkout']);
  const categoryMap = new Map<string, Set<string>>();

  catalog.forEach((product) => {
    const category = product.category || 'misc';
    const subCategory = product.subCategory || 'all';

    if (category && category !== 'misc') {
      baseRoutes.add(`/${category}`);
    }

    if (!categoryMap.has(category)) {
      categoryMap.set(category, new Set<string>());
    }
    categoryMap.get(category)?.add(subCategory);

    if (product.slug) {
      baseRoutes.add(`/products/${encodeURIComponent(product.slug)}`);
    }
  });

  for (const [category, subCategories] of categoryMap.entries()) {
    for (const subCategory of subCategories.values()) {
      if (!category || category === 'misc' || subCategory === 'all') continue;
      baseRoutes.add(`/${category}/${encodeURIComponent(subCategory)}`);
    }
  }

  return Array.from(baseRoutes);
};

const ensureHtmlExtension = (route: string) => {
  if (route === '/') {
    return path.join(distDir, 'index.html');
  }
  const segments = route.split('/').filter(Boolean);
  return path.join(distDir, ...segments, 'index.html');
};

const startStaticServer = async (root: string) => {
  const serve = serveStatic(root, { index: ['index.html'] });
  const indexHtml = await fs.readFile(path.join(root, 'index.html'), 'utf-8');

  const server = createServer((req, res) => {
    const done = finalhandler(req, res);
    serve(req, res, (err) => {
      if (err) {
        return done(err);
      }

      if (res.headersSent) {
        return;
      }

      const method = req.method || 'GET';
      if (method !== 'GET' && method !== 'HEAD') {
        return done();
      }

      const url = req.url ? new URL(req.url, 'http://localhost') : new URL('/', 'http://localhost');
      if (url.pathname.includes('.')) {
        return done();
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(indexHtml);
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(4173, resolve);
  });

  return server;
};

const reorderSeoHeadContent = (rawHtml: string) => {
  try {
    const $ = load(rawHtml);
    const head = $('head');

    if (!head.length) {
      return rawHtml;
    }

    const seoMetaNames = new Set(['description', 'keywords', 'author', 'product:tags']);
    const seoMetaNamePrefixes = ['twitter:', 'product:'];
    const seoMetaPropertyPrefixes = ['og:', 'product:'];

    const isSeoElement = (element: AnyNode) => {
      if (element.type !== 'tag') {
        return false;
      }

      const tagElement = element as DomElement;
      const tag = tagElement.name;
      const attribs = tagElement.attribs ?? {};
      const nameAttr = (attribs.name || '').toLowerCase();
      const propertyAttr = (attribs.property || '').toLowerCase();
      const relAttr = (attribs.rel || '').toLowerCase();
      const typeAttr = (attribs.type || '').toLowerCase();

      if (tag === 'meta') {
        if (seoMetaNames.has(nameAttr)) {
          return true;
        }
        if (seoMetaNamePrefixes.some((prefix) => nameAttr.startsWith(prefix))) {
          return true;
        }
        if (seoMetaPropertyPrefixes.some((prefix) => propertyAttr.startsWith(prefix))) {
          return true;
        }
        return false;
      }

      if (tag === 'link' && relAttr === 'canonical') {
        return true;
      }

      if (tag === 'script' && typeAttr === 'application/ld+json') {
        return true;
      }

      return false;
    };

    const nodesToMove: AnyNode[] = [];

    head.children().each((_, element) => {
      if (isSeoElement(element)) {
        nodesToMove.push(element);
      }
    });

    if (!nodesToMove.length) {
      return rawHtml;
    }

    const seoMarkup = nodesToMove.map((node) => {
      const markup = $.html(node) || '';
      $(node).remove();
      return markup;
    });

    const insertBlock = seoMarkup.join('\n');
    const titleNode = head.children('title').last();

    if (titleNode.length) {
      titleNode.after(`\n${insertBlock}`);
    } else {
      const firstExisting = head.children().first();
      if (firstExisting.length) {
        firstExisting.before(`${insertBlock}\n`);
      } else {
        head.append(insertBlock);
      }
    }

    let output = $.html();
    if (!output.trim().toLowerCase().startsWith('<!doctype')) {
      output = `<!DOCTYPE html>\n${output}`;
    }

    return output;
  } catch (error) {
    console.warn('[prerender] Unable to reorder head for SEO:', error);
    return rawHtml;
  }
};

async function prerender() {
  const catalog = await loadCatalogEntries();
  const routes = buildRoutes(catalog);

  if (!routes.length) {
    console.warn('[prerender] No routes detected, skipping prerender pass.');
    return;
  }

  const server = await startStaticServer(distDir);
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    for (const route of routes) {
      const targetUrl = `http://localhost:4173${route}`;
      console.log(`[prerender] Rendering ${targetUrl}`);
  await page.goto(targetUrl, { waitUntil: 'networkidle0' });
  await delay(150);
      const html = await page.content();
      const reorderedHtml = reorderSeoHeadContent(html);
      const prettyHtml = await prettier.format(reorderedHtml, {
        parser: 'html',
        printWidth: 100,
        htmlWhitespaceSensitivity: 'ignore',
      });
      const outputPath = ensureHtmlExtension(route);
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, prettyHtml, 'utf-8');
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('[prerender] Completed static rendering for', routes.length, 'routes.');
}

prerender().catch((error) => {
  console.error('[prerender] Failed:', error);
  process.exitCode = 1;
});
