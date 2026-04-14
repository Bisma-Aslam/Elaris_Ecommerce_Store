export const DEFAULT_METADATA = {
	siteName: 'Elaris Jewelry',
	title: 'Elaris Jewelry | Timeless Luxury Pieces',
	description:
		'Explore handcrafted rings, necklaces, earrings, and bracelets from Elaris Jewelry with curated collections for every milestone.',
	keywords: [
		'elaris jewelry',
		'luxury jewelry',
		'handcrafted fine jewelry',
		'diamond accessories',
		'modern heirloom pieces',
	],
	url: 'https://www.elaris.com',
	image:
		'https://images.unsplash.com/photo-1516632664305-eda5a7ba15b1?auto=format&fit=crop&w=1200&q=80',
	twitterHandle: '@ElarisJewelry',
};

export const PAGE_METADATA: Record<string, { title: string; description: string; keywords?: string[] }> = {
	home: {
		title: 'Elaris Jewelry | Handcrafted Luxury for Every Occasion',
		description:
			'Explore handcrafted rings, necklaces, earrings, and bracelets from Elaris Jewelry with curated collections for every milestone.',
		keywords: ['elaris jewelry', 'luxury jewelry', 'handcrafted fine jewelry', 'diamond accessories', 'modern heirloom pieces'],
	},
	collections: {
		title: 'Curated Jewelry Collections | Elaris Jewelry',
		description:
			'Browse curated jewelry themes from vintage romance to modern luxe with coordinated rings, necklaces, earrings, and bracelets ready to style.',
		keywords: ['jewelry collections', 'coordinated sets', 'modern luxe jewelry', 'vintage romance jewelry', 'elarise curation'],
	},
	wishlist: {
		title: 'Your Wishlist | Elaris Jewelry',
		description:
			'Save your favorite Elaris Jewelry pieces in one wishlist to compare styles, share inspiration, and plan your next purchase.',
		keywords: ['jewelry wishlist', 'saved favorites', 'elaris account', 'gift planning', 'style inspiration'],
	},
	checkout: {
		title: 'Secure Checkout | Elaris Jewelry',
		description:
			'Complete your Elaris Jewelry purchase with secure checkout, transparent pricing, and flexible shipping and gift packaging options.',
		keywords: ['secure checkout', 'elaris purchase', 'jewelry shipping', 'payment security', 'gift packaging'],
	},
	rings: {
		title: 'Luxury Rings Collection | Elaris Jewelry',
		description:
			'Discover engagement, wedding, cocktail, vintage, and promise rings crafted with diamonds, gemstones, and precious metals by Elaris Jewelry.',
		keywords: ['diamond rings', 'engagement rings', 'wedding bands', 'cocktail rings', 'elaris rings'],
	},
	'rings/engagement': {
		title: 'Engagement Rings | Elaris Jewelry',
		description:
			'Shop solitaire, halo, and bespoke engagement rings with certified diamonds, customizable settings, and complimentary resizing from Elaris Jewelry.',
		keywords: ['engagement rings', 'solitaire diamond ring', 'halo engagement', 'custom ring settings', 'elaris bridal'],
	},
	'rings/wedding': {
		title: 'Wedding Bands | Elaris Jewelry',
		description:
			'Find classic and contemporary wedding bands in platinum, gold, and mixed metal finishes designed for lifetime comfort and shine.',
		keywords: ['wedding bands', 'platinum ring', 'gold wedding band', 'comfort fit', 'bridal jewelry'],
	},
	'rings/vintage': {
		title: 'Vintage Rings | Elaris Jewelry',
		description:
			'Explore vintage-inspired rings with geometric Art Deco patterns, milgrain detailing, and heirloom gemstones for timeless romance.',
		keywords: ['vintage rings', 'art deco jewelry', 'heirloom gemstones', 'milgrain detailing', 'romantic rings'],
	},
	'rings/promise': {
		title: 'Promise Rings | Elaris Jewelry',
		description:
			'Celebrate meaningful milestones with dainty promise rings featuring heart motifs, petite diamonds, and polished gold finishes.',
		keywords: ['promise rings', 'heart ring', 'dainty jewelry', 'gold promise band', 'romantic gifts'],
	},
	'rings/cocktail': {
		title: 'Cocktail Rings | Elaris Jewelry',
		description:
			'Make a bold statement with cocktail rings showcasing oversized gemstones, intricate settings, and brilliant pave accents.',
		keywords: ['cocktail rings', 'statement jewelry', 'gemstone ring', 'pave diamonds', 'evening accessories'],
	},
	necklaces: {
		title: 'Necklaces & Pendants | Elaris Jewelry',
		description:
			'Layer delicate chains, diamond tennis necklaces, pendants, and statement pieces crafted for everyday elegance and special occasions.',
		keywords: ['necklaces', 'diamond tennis necklace', 'gold chains', 'pendant jewelry', 'layering pieces'],
	},
	'necklaces/diamond': {
		title: 'Diamond Necklaces | Elaris Jewelry',
		description:
			'Shop diamond necklaces from tennis strands to cascading statement pieces with brilliant, ethically sourced stones.',
		keywords: ['diamond necklace', 'tennis necklace', 'statement diamonds', 'ethical sourcing', 'luxury jewelry'],
	},
	'necklaces/pearl': {
		title: 'Pearl Necklaces | Elaris Jewelry',
		description:
			'Find luminous pearl necklaces with hand-knotted strands, modern pendants, and iridescent finishes to elevate any ensemble.',
		keywords: ['pearl necklace', 'hand knotted pearls', 'modern pearl pendant', 'iridescent jewelry', 'classic elegance'],
	},
	'necklaces/chains': {
		title: 'Chain Necklaces | Elaris Jewelry',
		description:
			'Discover versatile gold and silver chain necklaces in contemporary links perfect for layering or wearing solo.',
		keywords: ['gold chain necklace', 'silver chain', 'layering chains', 'modern links', 'versatile jewelry'],
	},
	'necklaces/pendant': {
		title: 'Pendant Necklaces | Elaris Jewelry',
		description:
			'Choose refined pendant necklaces featuring emerald, diamond, and gemstone centerpieces suspended on delicate chains.',
		keywords: ['pendant necklace', 'emerald pendant', 'diamond accents', 'gemstone jewelry', 'delicate chain'],
	},
	'necklaces/statement': {
		title: 'Statement Necklaces | Elaris Jewelry',
		description:
			'Turn heads with statement necklaces featuring dramatic silhouettes, cascading diamonds, and couture craftsmanship.',
		keywords: ['statement necklace', 'cascading diamonds', 'couture jewelry', 'bold accessories', 'luxury glamour'],
	},
	earrings: {
		title: 'Earrings for Every Style | Elaris Jewelry',
		description:
			'Browse studs, hoops, chandelier, drop, and vintage earrings with brilliant diamonds, pearls, and sculptural silhouettes.',
		keywords: ['earrings', 'diamond studs', 'gold hoops', 'chandelier earrings', 'drop earrings'],
	},
	'earrings/studs': {
		title: 'Stud Earrings | Elaris Jewelry',
		description:
			'Discover classic diamond stud earrings and modern gemstone studs designed for everyday brilliance and effortless styling.',
		keywords: ['diamond studs', 'gemstone studs', 'everyday earrings', 'classic jewelry', '14k gold earrings'],
	},
	'earrings/hoops': {
		title: 'Hoop Earrings | Elaris Jewelry',
		description:
			'Explore hoop earrings in polished gold, rose gold, and silver with sleek profiles and lightweight comfort.',
		keywords: ['hoop earrings', 'gold hoops', 'rose gold hoops', 'silver hoops', 'lightweight jewelry'],
	},
	'earrings/drops': {
		title: 'Drop Earrings | Elaris Jewelry',
		description:
			'Shop drop earrings featuring luminous pearls, delicate chains, and graceful movement for day-to-night elegance.',
		keywords: ['drop earrings', 'pearl drops', 'dangling earrings', 'graceful jewelry', 'evening accessories'],
	},
	'earrings/chandelier': {
		title: 'Chandelier Earrings | Elaris Jewelry',
		description:
			'Indulge in chandelier earrings embellished with sapphires, diamonds, and intricate metalwork for dramatic sparkle.',
		keywords: ['chandelier earrings', 'sapphire jewelry', 'diamond chandelier', 'ornate earrings', 'formal accessories'],
	},
	'earrings/vintage': {
		title: 'Vintage Earrings | Elaris Jewelry',
		description:
			'Admire vintage-inspired earrings with Art Deco geometry, milgrain details, and heirloom-worthy gemstones.',
		keywords: ['vintage earrings', 'art deco earrings', 'milgrain detail', 'heirloom jewelry', 'retro glamour'],
	},
	bracelets: {
		title: 'Bracelets & Bangles | Elaris Jewelry',
		description:
			'Find tennis bracelets, bangles, cuffs, charms, and chain bracelets crafted in gold, diamonds, and pearls for layered luxury.',
		keywords: ['bracelets', 'tennis bracelet', 'gold bangles', 'pearl bracelet', 'charm bracelet'],
	},
	'bracelets/tennis': {
		title: 'Tennis Bracelets | Elaris Jewelry',
		description:
			'Shop diamond tennis bracelets with secure settings and brilliant stones that deliver continuous sparkle.',
		keywords: ['tennis bracelet', 'diamond bracelet', 'secure clasp', 'continuous sparkle', 'luxury gifting'],
	},
	'bracelets/pearl': {
		title: 'Pearl Bracelets | Elaris Jewelry',
		description:
			'Discover pearl bracelets with luminous strands, polished clasps, and feminine finishes ideal for gifting.',
		keywords: ['pearl bracelet', 'freshwater pearls', 'graduated pearls', 'gift jewelry', 'feminine accessories'],
	},
	'bracelets/chains': {
		title: 'Chain Bracelets | Elaris Jewelry',
		description:
			'Explore modern chain bracelets in gold, rose gold, and silver link styles that stack effortlessly.',
		keywords: ['chain bracelet', 'gold links', 'rose gold bracelet', 'silver chain', 'stacking jewelry'],
	},
	'bracelets/charm': {
		title: 'Charm Bracelets | Elaris Jewelry',
		description:
			'Personalize your look with charm bracelets featuring emerald and diamond accents on delicate chains.',
		keywords: ['charm bracelet', 'emerald charms', 'diamond accents', 'personalized jewelry', 'delicate bracelet'],
	},
	'bracelets/bangles': {
		title: 'Bangle Bracelets | Elaris Jewelry',
		description:
			'Wear polished rose gold bangles with mixed textures designed to layer or shine solo.',
		keywords: ['bangle bracelet', 'rose gold bangles', 'textured bangles', 'stacking bangles', 'modern jewelry'],
	},
	'bracelets/cuff': {
		title: 'Cuff Bracelets | Elaris Jewelry',
		description:
			'Style vintage-inspired cuff bracelets with bold silhouettes, engraved details, and artisan finishes.',
		keywords: ['cuff bracelet', 'vintage cuff', 'engraved jewelry', 'bold silhouette', 'statement accessories'],
	},
};
