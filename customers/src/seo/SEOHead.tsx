import { Helmet } from 'react-helmet-async';
import { DEFAULT_METADATA } from './metadata';
import { ensureAbsoluteUrl } from '../utils/seo';

type KeywordInput = string | string[] | undefined;

interface SEOHeadProps {
	title?: string;
	description?: string;
	keywords?: KeywordInput;
	canonical?: string;
	image?: string;
	siteName?: string;
	noindex?: boolean;
	structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
	meta?: Array<{ name?: string; property?: string; content: string }>;
}

const normaliseKeywords = (keywords: KeywordInput): string => {
	if (!keywords) return DEFAULT_METADATA.keywords.join(', ');
	if (Array.isArray(keywords)) {
		return Array.from(new Set(keywords.map((entry) => entry.trim()).filter(Boolean))).join(', ');
	}
	return keywords;
};

const resolveCanonical = (canonical?: string) => {
	const base = DEFAULT_METADATA.url;
	return ensureAbsoluteUrl(canonical, base);
};

export function SEOHead({
	title,
	description,
	keywords,
	canonical,
	image,
	siteName,
	noindex = false,
	structuredData,
	meta = [],
}: SEOHeadProps) {
	const resolvedTitle = title || DEFAULT_METADATA.title;
	const resolvedDescription = description || DEFAULT_METADATA.description;
	const resolvedKeywords = normaliseKeywords(keywords) || DEFAULT_METADATA.keywords.join(', ');
	const resolvedCanonical = resolveCanonical(canonical);
	const resolvedImage = ensureAbsoluteUrl(image, DEFAULT_METADATA.image);
	const resolvedSiteName = siteName || DEFAULT_METADATA.siteName;

	return (
		<Helmet>
			<title>{resolvedTitle}</title>
			<meta name="description" content={resolvedDescription} />
			<meta name="keywords" content={resolvedKeywords} />
			<meta name="author" content={resolvedSiteName} />
			<meta property="og:type" content="website" />
			<meta property="og:title" content={resolvedTitle} />
			<meta property="og:description" content={resolvedDescription} />
			<meta property="og:site_name" content={resolvedSiteName} />
			{resolvedCanonical && <meta property="og:url" content={resolvedCanonical} />}
			{resolvedCanonical && <link rel="canonical" href={resolvedCanonical} />}
			{resolvedImage && <meta property="og:image" content={resolvedImage} />}
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={resolvedTitle} />
			<meta name="twitter:description" content={resolvedDescription} />
			{resolvedImage && <meta name="twitter:image" content={resolvedImage} />}
			{DEFAULT_METADATA.twitterHandle && (
				<meta name="twitter:site" content={DEFAULT_METADATA.twitterHandle} />
			)}
			{noindex && <meta name="robots" content="noindex, nofollow" />}
			{meta.map(({ name, property, content }, index) => (
				<meta key={`${name || property || 'meta'}-${index}`} {...(name ? { name } : { property })} content={content} />
			))}
			{structuredData && (
				<script type="application/ld+json">
					{JSON.stringify(structuredData, null, 0)}
				</script>
			)}
		</Helmet>
	);
}
