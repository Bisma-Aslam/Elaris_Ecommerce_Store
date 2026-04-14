const https = require('https');

const DEFAULT_MODEL =
  process.env.OPENROUTER_MODEL || process.env.MISTRAL_MODEL || 'mistralai/mistral-7b-instruct:free';
const REQUEST_TIMEOUT = Number(process.env.AI_TIMEOUT_MS || 20000);
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

const normaliseList = (value, max = 10) => {
  const arrayValue = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/\n|,|;/)
      : [];
  const seen = new Set();
  const result = [];
  arrayValue.forEach((entry) => {
    const text =
      typeof entry === 'string'
        ? entry.trim()
        : typeof entry === 'number'
          ? String(entry)
          : '';
    if (!text) return;
    const key = text.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(text);
  });
  return result.slice(0, max);
};

const mergeUniqueValues = (...lists) => {
  const seen = new Set();
  const merged = [];
  lists
    .flat()
    .map((entry) =>
      typeof entry === 'string'
        ? entry.trim()
        : typeof entry === 'number'
          ? String(entry)
          : ''
    )
    .forEach((text) => {
      if (!text) return;
      const key = text.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      merged.push(text);
    });
  return merged;
};

const stripHtml = (value = '') => value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const normaliseKey = (key = '') => key.replace(/[\s_-]+/g, '').toLowerCase();

const buildKeyIndex = (source = {}) => {
  const map = new Map();
  if (!source || typeof source !== 'object') {
    return map;
  }
  Object.entries(source).forEach(([key, value]) => {
    if (typeof key !== 'string') return;
    map.set(key, value);
    map.set(normaliseKey(key), value);
  });
  return map;
};

const pickField = (index, ...candidates) => {
  if (!index || typeof index.get !== 'function') {
    return undefined;
  }
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (index.has(candidate)) return index.get(candidate);
    const normalised = normaliseKey(candidate);
    if (index.has(normalised)) return index.get(normalised);
  }
  return undefined;
};

const deriveKeywordSeeds = (context = {}) => {
  const candidates = [];
  if (context.name) {
    candidates.push(String(context.name));
  }
  if (context.subCategory && context.category) {
    candidates.push(`${context.subCategory} ${context.category}`);
  } else if (context.category) {
    candidates.push(context.category);
  }
  if (context.materials) {
    candidates.push(context.materials);
  }
  if (context.gemstones) {
    candidates.push(context.gemstones);
  }
  if (context.occasion) {
    candidates.push(`${context.occasion} gift`);
  }
  if (context.audience) {
    candidates.push(`${context.audience} jewelry`);
  }
  if (Array.isArray(context.highlights) && context.highlights.length) {
    candidates.push(...context.highlights);
  }
  if (!candidates.length) {
    candidates.push('luxury jewelry', 'artisan craftsmanship', 'fine accessories');
  }
  return normaliseList(candidates, 12);
};

const buildFallbackDescription = (context = {}, keywords = []) => {
  const sentences = [];
  if (context.name) {
    const categoryLabel = context.subCategory || context.category || 'jewelry piece';
    sentences.push(`Introducing the ${context.name}, a ${categoryLabel} crafted for modern luxury.`);
  }
  if (context.materials || context.gemstones) {
    sentences.push(
      `Hand-finished with ${[context.materials, context.gemstones].filter(Boolean).join(' and ') || 'premium materials'}, it delivers lasting brilliance.`
    );
  }
  if (Array.isArray(context.highlights) && context.highlights.length) {
    sentences.push(`Highlights include ${context.highlights.join(', ')}.`);
  }
  if (keywords.length) {
    sentences.push(`Perfect for ${keywords.slice(0, 3).join(', ')}, it elevates every occasion.`);
  } else if (context.occasion) {
    sentences.push(`Designed for ${context.occasion}, it completes any look.`);
  }
  if (!sentences.length && context.description) {
    sentences.push(stripHtml(context.description));
  }
  if (!sentences.length) {
    sentences.push(
      'Handcrafted with premium materials, this limited-edition piece blends timeless elegance with modern minimalism for effortless everyday luxury.'
    );
  }
  return sentences.join(' ');
};

const buildFallbackLongTail = (baseKeywords = [], context = {}) => {
  const anchors = baseKeywords.slice(0, 6);
  if (!anchors.length) {
    anchors.push(...deriveKeywordSeeds(context).slice(0, 4));
  }
  const suffixes = mergeUniqueValues(
    context.occasion ? `for ${context.occasion}` : '',
    context.audience ? `for ${context.audience}` : '',
    context.category ? `${context.category} lovers` : '',
    'for gifting',
    'for everyday wear',
    'with easy monthly payments',
    'with certified stones'
  ).filter(Boolean);

  if (!suffixes.length) {
    suffixes.push('handcrafted luxury', 'statement style', 'minimalist wardrobes');
  }

  const combos = [];
  anchors.forEach((keyword) => {
    suffixes.forEach((suffix) => {
      combos.push(`${keyword} ${suffix}`);
    });
  });

  return combos;
};

const truncate = (value = '', limit) => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!limit) return trimmed;
  return trimmed.length > limit ? `${trimmed.slice(0, limit - 1).trim()}…` : trimmed;
};

const normaliseSlugValue = (value = '') => {
  if (typeof value !== 'string') return '';
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
};

const pickSlugCandidate = (...values) => {
  for (const value of values) {
    if (!value) continue;
    const slug = normaliseSlugValue(String(value));
    if (slug) return slug;
  }
  return '';
};

const buildTagList = (values = []) =>
  values
    .map((value) => normaliseSlugValue(String(value)))
    .filter(Boolean)
    .slice(0, 8);

const buildPrompt = (payload = {}) => {
  const promptContext = {
    name: payload.name,
    category: payload.category,
    subCategory: payload.subCategory,
    price: payload.price,
    materials: payload.materials,
    gemstones: payload.gemstones,
    occasion: payload.occasion,
    audience: payload.audience,
    tone: payload.tone || 'elevated yet warm',
    highlights: payload.highlights,
    keywords: payload.keywords,
    userKeywords: payload.userKeywords,
    tags: payload.tags,
    description: payload.description,
  };

  return `You are an ecommerce SEO copywriter for a luxury jewelry brand.
Generate refined marketing copy and SEO assets for the product defined below.

Return ONLY valid JSON using this exact schema:
{
  "metaTitle": string <= 60 characters,
  "metaDescription": string <= 160 characters,
  "description": string (2 concise paragraphs),
  "simpleDescription": string <= 240 characters (plain text, no HTML),
  "keywords": string[4-6],
  "longTailKeywords": string[5-10],
  "tags": string[4-8],
  "slug": string (lowercase, URL-safe, hyphen separated)
}

Tone guidelines:
- Sophisticated, modern luxury
- Emphasise craftsmanship, materials, and emotional context
- Highlight search-friendly long-tail keywords organically
- Blend provided keywords and hints with fresh relevant keyword ideas
- No hashtags in keywords; tags should be lowercase without spaces (use dashes)
- Long-tail keywords must be highly specific search phrases (3-6 words)
- Slug must stay under 80 characters and avoid filler words like "the" or "and"

Product context:
${JSON.stringify(promptContext, null, 2)}
`;
};

const buildRequestBody = (prompt) => ({
  model: DEFAULT_MODEL,
  messages: [
    {
      role: 'system',
      content:
        'You are a senior ecommerce SEO copywriter. Always respond with valid JSON only. Never wrap the JSON in markdown code fences. If you notice malformed JSON, fix it before replying.',
    },
    {
      role: 'user',
      content: prompt,
    },
  ],
  temperature: 0.35,
  top_p: 0.9,
  presence_penalty: 0.1,
  frequency_penalty: 0.1,
  stream: false,
});

const callModel = (apiKey, payload) =>
  new Promise((resolve, reject) => {
    const url = new URL(OPENROUTER_ENDPOINT);
    const body = JSON.stringify(payload);

    const request = https.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        path: url.pathname,
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://admin.elaris.local',
          'X-Title': process.env.OPENROUTER_APP_NAME || 'Elaris Admin',
        },
      },
      (response) => {
        let responseBody = '';
        response.on('data', (chunk) => {
          responseBody += chunk;
        });
        response.on('end', () => {
          if (response.statusCode && response.statusCode >= 400) {
            let message = `OpenRouter API error (${response.statusCode})`;
            try {
              const parsed = JSON.parse(responseBody);
              if (parsed.error?.message) message = parsed.error.message;
            } catch (_err) {
              // ignore JSON parse error, fall back to default message
            }
            const error = new Error(message);
            error.status = response.statusCode;
            error.details = responseBody;
            return reject(error);
          }
          resolve(responseBody);
        });
      }
    );

    request.on('error', (error) => {
      reject(error);
    });

    request.setTimeout(REQUEST_TIMEOUT, () => {
      request.destroy(new Error('OpenRouter request timed out'));
    });

    request.write(body);
    request.end();
  });

const parseModelBody = (body) => {
  try {
    const parsed = JSON.parse(body);
    const content = parsed?.choices?.[0]?.message?.content;
    if (typeof content === 'string') {
      return content;
    }
    if (parsed?.error) {
      const error = new Error(parsed.error?.message || 'OpenRouter returned an error');
      error.status = parsed.error?.code || 502;
      throw error;
    }
  } catch (_err) {
    // fall through
  }
  return body;
};

const extractJson = (text) => {
  if (!text) return {};
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch (_err) {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      const snippet = trimmed.slice(start, end + 1);
      try {
        return JSON.parse(snippet);
      } catch (_innerErr) {
        // ignore and fall through
      }
    }
  }
  const error = new Error('AI response did not include valid JSON payload');
  error.status = 502;
  throw error;
};

const sanitiseSuggestions = (raw = {}, context = {}) => {
  const keyIndex = buildKeyIndex(raw);

  const seededKeywords = normaliseList(context.keywords, 12);
  const hintKeywords = normaliseList(context.userKeywords, 12);
  const aiKeywords = normaliseList(pickField(keyIndex, 'keywords', 'keywordList', 'focusKeywords'), 12);
  let baseKeywords = mergeUniqueValues(seededKeywords, hintKeywords, aiKeywords);
  if (!baseKeywords.length) {
    baseKeywords = deriveKeywordSeeds(context);
  }
  if (!baseKeywords.length) {
    baseKeywords = ['luxury jewelry', 'artisanal craftsmanship'];
  }

  const aiLongTail = normaliseList(
    pickField(keyIndex, 'longTailKeywords', 'long_tail_keywords', 'longTail', 'longTailTerms'),
    12
  );
  const fallbackLongTail = buildFallbackLongTail(baseKeywords, context);
  const combinedLongTail = mergeUniqueValues(aiLongTail, fallbackLongTail, baseKeywords.slice(0, 6));

  const tagsSource = normaliseList(pickField(keyIndex, 'tags', 'tagList', 'hashTags'), 10);
  let combinedTags = tagsSource.length ? tagsSource : mergeUniqueValues(combinedLongTail, context.tags, baseKeywords);
  if (!combinedTags.length) {
    combinedTags = deriveKeywordSeeds(context);
  }
  const tags = buildTagList(combinedTags.length ? combinedTags : ['luxury-jewelry', 'fine-craft']);

  const plainDescription = stripHtml(context.description || '');
  const fallbackDescription = buildFallbackDescription(context, baseKeywords);
  const descriptionSource = pickField(
    keyIndex,
    'description',
    'body',
    'productDescription',
    'marketingCopy',
    'productStory'
  );
  const descriptionRaw = descriptionSource || plainDescription || fallbackDescription;
  const ensuredDescription = truncate(descriptionRaw, 1200) || fallbackDescription;

  const simpleSource = pickField(
    keyIndex,
    'simpleDescription',
    'simple_summary',
    'shortDescription',
    'snippet',
    'preview'
  );
  const simpleRaw = simpleSource || plainDescription || descriptionRaw;
  const ensuredSimple = truncate(simpleRaw, 240) || truncate(fallbackDescription, 240);

  const metaTitleFallback = context.name || `${context.category || 'Luxury'} Jewelry`;
  const metaTitleSource = pickField(keyIndex, 'metaTitle', 'title', 'headline', 'seoTitle') || metaTitleFallback;
  const metaDescriptionSource =
    pickField(keyIndex, 'metaDescription', 'summary', 'meta_description', 'seoDescription') ||
    simpleRaw ||
    descriptionRaw ||
    fallbackDescription;
  const slugSource = pickField(keyIndex, 'slug', 'seoSlug', 'handle');

  return {
    metaTitle: truncate(metaTitleSource, 60) || truncate(metaTitleFallback, 60),
    metaDescription: truncate(metaDescriptionSource, 160) || truncate(fallbackDescription, 160),
    description: ensuredDescription,
    simpleDescription: ensuredSimple,
    keywords: baseKeywords.slice(0, 20),
    longTailKeywords: combinedLongTail.slice(0, 20),
    tags,
    slug: pickSlugCandidate(slugSource, metaTitleSource, ensuredSimple, ensuredDescription, context.name),
  };
};

async function generateSeoSuggestions(payload) {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.HUGGINGFACE_API_KEY || process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    const error = new Error('Missing OPENROUTER_API_KEY environment variable');
    error.status = 400;
    throw error;
  }

  const prompt = buildPrompt(payload);
  const body = buildRequestBody(prompt);
  const response = await callModel(apiKey, body);
  const textual = parseModelBody(response);
  const parsed = extractJson(textual);

  return {
    prompt,
    raw: textual,
    suggestions: sanitiseSuggestions(parsed, payload),
  };
}

module.exports = {
  generateSeoSuggestions,
};
