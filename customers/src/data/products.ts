import { Product } from '../types';
import { buildSeoDescription, buildSeoKeywords, slugify } from '../utils/seo';
import { DEFAULT_METADATA } from '../seo/metadata';

export const seedProducts: Product[] = [
  // Rings
  {
    id: 1,
    name: "Classic Solitaire Diamond Ring",
    price: 2499,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1561151743-ee18310c2230?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWFtb25kJTIwZW5nYWdlbWVudCUyMHJpbmd8ZW58MXx8fHwxNzU4ODcyNzY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 127,
    isNew: false,
    isBestSeller: true,
    category: "rings",
    subCategory: "engagement",
    description: "A timeless classic featuring a brilliant round diamond in a traditional six-prong setting. Crafted from 18k white gold with a 1-carat center stone.",
    inStock: true,
    seoDescription: "Classic solitaire engagement ring with a 1-carat round diamond in a six-prong 18k white gold setting crafted for timeless sparkle.",
    seoKeywords: "solitaire engagement ring, 1 carat diamond, six prong setting, white gold ring, timeless bridal",
    seoTags: ["rings", "engagement", "solitaire", "diamond", "classic-solitaire-diamond-ring"],
  },
  {
    id: 2,
    name: "Vintage Art Deco Ring",
    price: 1899,
    originalPrice: 2299,
    image: "https://images.unsplash.com/photo-1595538934869-503c9448981b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwYXJ0JTIwZGVjbyUyMHJpbmd8ZW58MXx8fHwxNzU4ODcyNzcxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 89,
    isNew: false,
    isBestSeller: false,
    category: "rings",
    subCategory: "vintage",
    description: "Inspired by the glamorous Art Deco era, this ring features geometric patterns with diamonds and sapphires in a platinum setting.",
    inStock: true,
    seoDescription: "Vintage Art Deco ring with geometric platinum design, sparkling diamonds, and blue sapphires inspired by roaring twenties glamour.",
    seoKeywords: "vintage ring, art deco jewelry, platinum ring, diamond sapphire, heirloom style",
    seoTags: ["rings", "vintage", "art-deco", "sapphire", "vintage-art-deco-ring"],
  },
  {
    id: 3,
    name: "Rose Gold Halo Engagement Ring",
    price: 3299,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGhhbG8lMjByaW5nfGVufDF8fHx8MTc1ODg3Mjc3NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 203,
    isNew: true,
    isBestSeller: true,
    category: "rings",
    subCategory: "engagement",
    description: "A stunning halo design in rose gold featuring a center diamond surrounded by smaller diamonds for maximum brilliance and sparkle.",
    inStock: true,
    seoDescription: "Rose gold halo engagement ring showcasing a brilliant center diamond framed by pave accents for radiant sparkle.",
    seoKeywords: "halo engagement ring, rose gold ring, pave diamonds, bridal jewelry, sparkling halo",
    seoTags: ["rings", "engagement", "halo", "rose-gold", "rose-gold-halo-engagement-ring"],
  },
  {
    id: 4,
    name: "Platinum Wedding Band",
    price: 899,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1708739300121-b5a26a3a5928?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGF0aW51bSUyMHdlZGRpbmclMjBiYW5kfGVufDF8fHx8MTc1ODg3Mjc3OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.7,
    reviews: 156,
    isNew: false,
    isBestSeller: false,
    category: "rings",
    subCategory: "wedding",
    description: "A classic platinum wedding band with a comfort fit design. Perfect for everyday wear with its durable and timeless styling.",
    inStock: true,
  seoDescription: "Comfort-fit platinum wedding band with smooth profile and lasting luster designed for everyday wear.",
  seoKeywords: "platinum wedding band, comfort fit ring, mens wedding band, classic band, durable platinum",
  seoTags: ["rings", "wedding", "platinum", "band", "platinum-wedding-band"],
    colorVariants: [
      {
        name: "Platinum",
        hexCode: "#E5E4E2",
        image: "https://images.unsplash.com/photo-1708739300121-b5a26a3a5928?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGF0aW51bSUyMHdlZGRpbmclMjBiYW5kfGVufDF8fHx8MTc1ODg3Mjc3OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Yellow Gold",
        hexCode: "#FFD700",
        image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwd2VkZGluZyUyMGJhbmR8ZW58MXx8fHwxNzU4ODcyNzc4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Rose Gold",
        hexCode: "#E0BFB8",
        image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGhhbG8lMjByaW5nfGVufDF8fHx8MTc1ODg3Mjc3NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ]
  },
  {
    id: 5,
    name: "Promise Ring with Heart Design",
    price: 599,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1683245597322-79659ee86fb3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9taXNlJTIwcmluZyUyMGhlYXJ0fGVufDF8fHx8MTc1ODg3Mjc4Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.6,
    reviews: 94,
    isNew: true,
    isBestSeller: false,
    category: "rings",
    subCategory: "promise",
    description: "A romantic promise ring featuring intertwined hearts with small diamonds, crafted in 14k yellow gold.",
    inStock: true,
    seoDescription: "Heart motif promise ring in 14k yellow gold with petite diamond accents celebrating meaningful commitments.",
    seoKeywords: "promise ring, heart ring, yellow gold ring, dainty jewelry, romantic gift",
    seoTags: ["rings", "promise", "heart", "yellow-gold", "promise-ring-with-heart-design"],
  },
  {
    id: 6,
    name: "Emerald Cocktail Ring",
    price: 2899,
    originalPrice: 3199,
    image: "https://images.unsplash.com/photo-1689775703592-976824d76033?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyYWxkJTIwY29ja3RhaWwlMjByaW5nfGVufDF8fHx8MTc1ODg3Mjc4Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 178,
    isNew: false,
    isBestSeller: true,
    category: "rings",
    subCategory: "cocktail",
    description: "A bold statement ring featuring a large emerald center stone surrounded by diamonds in an intricate setting.",
    inStock: true,
    seoDescription: "Bold emerald cocktail ring featuring a vibrant center stone encircled by diamonds for dazzling evening style.",
    seoKeywords: "emerald cocktail ring, statement ring, diamond halo, evening jewelry, luxury gemstone",
    seoTags: ["rings", "cocktail", "emerald", "statement", "emerald-cocktail-ring"],
  },

  // Necklaces
  {
    id: 7,
    name: "Diamond Tennis Necklace",
    price: 3499,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1663568675454-ecd65012d8f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWFtb25kJTIwdGVubmlzJTIwbmVja2xhY2V8ZW58MXx8fHwxNzU4ODcyNzkwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 142,
    isNew: false,
    isBestSeller: true,
    category: "necklaces",
    subCategory: "diamond",
    description: "A luxurious tennis necklace featuring round brilliant diamonds in a continuous line, set in 18k white gold.",
    inStock: true,
    seoDescription: "Diamond tennis necklace with continuous brilliant-cut stones set in 18k white gold for refined radiance.",
    seoKeywords: "diamond tennis necklace, white gold necklace, continuous diamonds, luxury necklace, evening jewelry",
    seoTags: ["necklaces", "diamond", "tennis", "white-gold", "diamond-tennis-necklace"],
  },
  {
    id: 8,
    name: "Pearl Strand Necklace",
    price: 899,
    originalPrice: 1199,
    image: "https://images.unsplash.com/photo-1690322041787-dc67d0624a0a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZWFybCUyMHN0cmFuZCUyMG5lY2tsYWNlfGVufDF8fHx8MTc1ODg3Mjc5M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 89,
    isNew: false,
    isBestSeller: false,
    category: "necklaces",
    subCategory: "pearl",
    description: "Classic freshwater pearl necklace with hand-knotted silk thread and sterling silver clasp. Timeless elegance for any occasion.",
    inStock: true,
    seoDescription: "Hand-knotted freshwater pearl necklace with classic strand silhouette and sterling silver clasp.",
    seoKeywords: "pearl necklace, freshwater pearls, hand knotted, classic strand, bridal jewelry",
    seoTags: ["necklaces", "pearl", "classic", "strand", "pearl-strand-necklace"],
  },
  {
    id: 9,
    name: "Gold Chain Necklace",
    price: 1299,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1598011077297-9d340d222163?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwY2hhaW4lMjBuZWNrbGFjZXxlbnwxfHx8fDE3NTg4NzI3OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.7,
    reviews: 156,
    isNew: true,
    isBestSeller: false,
    category: "necklaces",
    subCategory: "chains",
    description: "A versatile 18k gold chain necklace with a modern cable link design. Perfect for layering or wearing alone.",
    inStock: true,
  seoDescription: "18k gold chain necklace with modern cable links ideal for layering or wearing solo.",
  seoKeywords: "gold chain necklace, cable link chain, layering jewelry, 18k gold, modern necklace",
  seoTags: ["necklaces", "chains", "layering", "gold", "gold-chain-necklace"],
    colorVariants: [
      {
        name: "Yellow Gold",
        hexCode: "#FFD700",
        image: "https://images.unsplash.com/photo-1598011077297-9d340d222163?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwY2hhaW4lMjBuZWNrbGFjZXxlbnwxfHx8fDE3NTg4NzI3OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Silver",
        hexCode: "#C0C0C0",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaWx2ZXIlMjBjaGFpbiUyMG5lY2tsYWNlfGVufDF8fHx8MTc1ODg3Mjc5Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ]
  },
  {
    id: 10,
    name: "Emerald Pendant Necklace",
    price: 2799,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1583937443351-f2f669fbe2cf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyYWxkJTIwcGVuZGFudCUyMG5lY2tsYWNlfGVufDF8fHx8MTc1ODg3MjgwMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 98,
    isNew: false,
    isBestSeller: true,
    category: "necklaces",
    subCategory: "pendant",
    description: "An elegant emerald pendant suspended from a delicate gold chain, featuring a pear-shaped emerald with diamond accents.",
    inStock: true,
    seoDescription: "Emerald pendant necklace featuring pear-shaped gemstone with diamond accents on a delicate gold chain.",
    seoKeywords: "emerald pendant, gemstone necklace, diamond accents, gold chain, luxury pendant",
    seoTags: ["necklaces", "pendant", "emerald", "diamond", "emerald-pendant-necklace"],
  },
  {
    id: 11,
    name: "Statement Diamond Necklace",
    price: 5999,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1718698028514-7b5029017de5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGF0ZW1lbnQlMjBkaWFtb25kJTIwbmVja2xhY2V8ZW58MXx8fHwxNzU4ODcyODAzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 134,
    isNew: false,
    isBestSeller: false,
    category: "necklaces",
    subCategory: "statement",
    description: "A show-stopping statement necklace with cascading diamonds in an intricate floral design, perfect for special occasions.",
    inStock: true,
    seoDescription: "Statement diamond necklace with cascading floral-inspired design delivering dramatic sparkle for formal occasions.",
    seoKeywords: "statement diamond necklace, floral design, evening jewelry, luxury diamonds, formal accessory",
    seoTags: ["necklaces", "statement", "diamond", "evening", "statement-diamond-necklace"],
  },

  // Earrings
  {
    id: 12,
    name: "Diamond Stud Earrings",
    price: 1899,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1725266698864-d762b3f23a96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWFtb25kJTIwc3R1ZCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgwNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 245,
    isNew: false,
    isBestSeller: true,
    category: "earrings",
    subCategory: "studs",
    description: "Classic diamond stud earrings featuring 1-carat total weight round brilliant diamonds in 14k white gold settings.",
    inStock: true,
  seoDescription: "One-carat total weight diamond stud earrings set in 14k white gold for everyday brilliance.",
  seoKeywords: "diamond stud earrings, 1ct studs, white gold earrings, everyday luxury, bridal accessory",
  seoTags: ["earrings", "studs", "diamond", "white-gold", "diamond-stud-earrings"],
    colorVariants: [
      {
        name: "White Gold",
        hexCode: "#E8E8E8",
        image: "https://images.unsplash.com/photo-1725266698864-d762b3f23a96?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWFtb25kJTIwc3R1ZCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgwNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Yellow Gold",
        hexCode: "#FFD700",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwZGlhbW9uZCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgwNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Rose Gold",
        hexCode: "#E0BFB8",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgwNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ]
  },
  {
    id: 13,
    name: "Pearl Drop Earrings",
    price: 599,
    originalPrice: 799,
    image: "https://images.unsplash.com/photo-1699894717164-e2a77d30a6fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZWFybCUyMGRyb3AlMjBlYXJyaW5nc3xlbnwxfHx8fDE3NTg4NzI4MDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.7,
    reviews: 123,
    isNew: false,
    isBestSeller: false,
    category: "earrings",
    subCategory: "drops",
    description: "Elegant drop earrings featuring lustrous freshwater pearls suspended from delicate gold chains.",
    inStock: true,
    seoDescription: "Pearl drop earrings suspended from delicate gold chains offering graceful movement and luminous shine.",
    seoKeywords: "pearl drop earrings, dangling pearls, gold earrings, elegant jewelry, evening accessory",
    seoTags: ["earrings", "drops", "pearl", "gold", "pearl-drop-earrings"],
  },
  {
    id: 14,
    name: "Gold Hoop Earrings",
    price: 799,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1708389828544-b394501c5700?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwaG9vcCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgxM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 189,
    isNew: true,
    isBestSeller: true,
    category: "earrings",
    subCategory: "hoops",
    description: "Modern gold hoop earrings with a sleek, polished finish. Lightweight and comfortable for everyday wear.",
    inStock: true,
  seoDescription: "Sleek gold hoop earrings in a polished finish designed for lightweight, versatile styling.",
  seoKeywords: "gold hoop earrings, lightweight hoops, polished gold, everyday jewelry, modern hoops",
  seoTags: ["earrings", "hoops", "gold", "versatile", "gold-hoop-earrings"],
    colorVariants: [
      {
        name: "Yellow Gold",
        hexCode: "#FFD700",
        image: "https://images.unsplash.com/photo-1708389828544-b394501c5700?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwaG9vcCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgxM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Rose Gold",
        hexCode: "#E0BFB8",
        image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgxM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Silver",
        hexCode: "#C0C0C0",
        image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaWx2ZXIlMjBob29wJTIwZWFycmluZ3N8ZW58MXx8fHwxNzU4ODcyODEzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ]
  },
  {
    id: 15,
    name: "Sapphire Chandelier Earrings",
    price: 2299,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1671513577548-20ec8027d6e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYXBwaGlyZSUyMGNoYW5kZWxpZXIlMjBlYXJyaW5nc3xlbnwxfHx8fDE3NTg4NzI4MTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 87,
    isNew: false,
    isBestSeller: false,
    category: "earrings",
    subCategory: "chandelier",
    description: "Dramatic chandelier earrings featuring blue sapphires and diamonds in an ornate design perfect for formal events.",
    inStock: true,
    seoDescription: "Chandelier earrings with blue sapphires and diamonds in ornate silhouettes perfect for gala nights.",
    seoKeywords: "sapphire chandelier earrings, diamond accents, luxury evening earrings, ornate design, formal jewelry",
    seoTags: ["earrings", "chandelier", "sapphire", "evening", "sapphire-chandelier-earrings"],
  },
  {
    id: 16,
    name: "Vintage Art Deco Earrings",
    price: 1599,
    originalPrice: 1899,
    image: "https://images.unsplash.com/photo-1631017666042-64ca242bc02d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwYXJ0JTIwZGVjbyUyMGVhcnJpbmdzfGVufDF8fHx8MTc1ODg3MjgyMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 94,
    isNew: false,
    isBestSeller: false,
    category: "earrings",
    subCategory: "vintage",
    description: "Vintage-inspired Art Deco earrings with geometric patterns and milgrain detailing in platinum and diamonds.",
    inStock: true,
    seoDescription: "Vintage Art Deco earrings featuring geometric platinum-inspired lines and sparkling diamond details.",
    seoKeywords: "vintage earrings, art deco jewelry, geometric design, diamond earrings, retro glamour",
    seoTags: ["earrings", "vintage", "art-deco", "diamond", "vintage-art-deco-earrings"],
  },

  // Bracelets
  {
    id: 17,
    name: "Diamond Tennis Bracelet",
    price: 2899,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1663568675454-ecd65012d8f0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWFtb25kJTIwdGVubmlzJTIwYnJhY2VsZXR8ZW58MXx8fHwxNzU4ODcyODIzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.9,
    reviews: 167,
    isNew: false,
    isBestSeller: true,
    category: "bracelets",
    subCategory: "tennis",
    description: "Classic diamond tennis bracelet with round brilliant diamonds in a continuous line setting, crafted in 18k white gold.",
    inStock: true,
    seoDescription: "Diamond tennis bracelet with secure clasp and continuous brilliance, crafted in 18k white gold.",
    seoKeywords: "diamond tennis bracelet, white gold bracelet, secure clasp, continuous sparkle, luxury gift",
    seoTags: ["bracelets", "tennis", "diamond", "white-gold", "diamond-tennis-bracelet"],
  },
  {
    id: 18,
    name: "Pearl Strand Bracelet",
    price: 599,
    originalPrice: 799,
    image: "https://images.unsplash.com/photo-1704203355458-b36cb43eacf8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZWFybCUyMGJyYWNlbGV0JTIwamV3ZWxyeXxlbnwxfHx8fDE3NTg4NzI4MjZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.7,
    reviews: 98,
    isNew: false,
    isBestSeller: false,
    category: "bracelets",
    subCategory: "pearl",
    description: "Delicate pearl bracelet featuring graduated freshwater pearls with a sterling silver clasp.",
    inStock: true,
    seoDescription: "Graduated freshwater pearl bracelet finished with a polished sterling clasp for refined femininity.",
    seoKeywords: "pearl bracelet, freshwater pearls, graduated strand, sterling clasp, feminine jewelry",
    seoTags: ["bracelets", "pearl", "strand", "sterling", "pearl-strand-bracelet"],
  },
  {
    id: 19,
    name: "Gold Chain Bracelet",
    price: 899,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1744472457504-f99a96ecbd3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwY2hhaW4lMjBicmFjZWxldHxlbnwxfHx8fDE3NTg4NzI4MzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 134,
    isNew: true,
    isBestSeller: true,
    category: "bracelets",
    subCategory: "chains",
    description: "Modern gold chain bracelet with a contemporary link design, perfect for stacking or wearing alone.",
    inStock: true,
  seoDescription: "Modern gold chain bracelet with contemporary links designed to stack or shine solo.",
  seoKeywords: "gold chain bracelet, link bracelet, stacking jewelry, modern gold, everyday bracelet",
  seoTags: ["bracelets", "chains", "gold", "stacking", "gold-chain-bracelet"],
    colorVariants: [
      {
        name: "Yellow Gold",
        hexCode: "#FFD700",
        image: "https://images.unsplash.com/photo-1744472457504-f99a96ecbd3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkJTIwY2hhaW4lMjBicmFjZWxldHxlbnwxfHx8fDE3NTg4NzI4MzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Rose Gold",
        hexCode: "#E0BFB8",
        image: "https://images.unsplash.com/photo-1696527018164-1cf3fdeb0255?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGJyYWNlbGV0fGVufDF8fHx8MTc1ODg3MjgzMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      },
      {
        name: "Silver",
        hexCode: "#C0C0C0",
        image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaWx2ZXIlMjBjaGFpbiUyMGJyYWNlbGV0fGVufDF8fHx8MTc1ODg3MjgzMHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
      }
    ]
  },
  {
    id: 20,
    name: "Emerald Charm Bracelet",
    price: 1599,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1707222610462-e791a48fcfdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyYWxkJTIwY2hhcm0lMjBicmFjZWxldHxlbnwxfHx8fDE3NTg4NzI4MzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.6,
    reviews: 76,
    isNew: false,
    isBestSeller: false,
    category: "bracelets",
    subCategory: "charm",
    description: "Elegant charm bracelet featuring emerald and diamond charms on a delicate gold chain.",
    inStock: true,
    seoDescription: "Delicate charm bracelet showcasing emerald and diamond charms on a sleek gold chain.",
    seoKeywords: "emerald charm bracelet, diamond charms, gold bracelet, personalized jewelry, luxury charm",
    seoTags: ["bracelets", "charm", "emerald", "diamond", "emerald-charm-bracelet"],
  },
  {
    id: 21,
    name: "Rose Gold Bangle Set",
    price: 1299,
    originalPrice: null,
    image: "https://images.unsplash.com/photo-1696527018164-1cf3fdeb0255?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb3NlJTIwZ29sZCUyMGJhbmdsZSUyMHNldHxlbnwxfHx8fDE3NTg4NzI4Mzd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.8,
    reviews: 123,
    isNew: true,
    isBestSeller: false,
    category: "bracelets",
    subCategory: "bangles",
    description: "Set of three rose gold bangles with different textures and finishes, designed to be worn together or separately.",
    inStock: true,
    seoDescription: "Set of three rose gold bangles with mixed textures built for layered shine and modern elegance.",
    seoKeywords: "rose gold bangles, bangle set, stacking bracelets, textured bangles, modern jewelry",
    seoTags: ["bracelets", "bangles", "rose-gold", "stacking", "rose-gold-bangle-set"],
  },
  {
    id: 22,
    name: "Vintage Cuff Bracelet",
    price: 1199,
    originalPrice: 1399,
    image: "https://images.unsplash.com/photo-1625417255685-9889e8dd94d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwY3VmZiUyMGJyYWNlbGV0fGVufDF8fHx8MTc1ODg3Mjg0MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    rating: 4.7,
    reviews: 89,
    isNew: false,
    isBestSeller: false,
    category: "bracelets",
    subCategory: "cuff",
    description: "Bold vintage-inspired cuff bracelet with intricate engraving and diamond accents in sterling silver.",
    inStock: true,
    seoDescription: "Vintage cuff bracelet with engraved detailing and diamond accents delivering bold heirloom appeal.",
    seoKeywords: "vintage cuff bracelet, engraved silver, diamond accents, statement cuff, heirloom jewelry",
    seoTags: ["bracelets", "cuff", "vintage", "engraved", "vintage-cuff-bracelet"],
  },
];

seedProducts.forEach((product) => {
  product.slug = product.slug || slugify(product.name);
  product.imageAlt = product.imageAlt || product.name;
  product.seoTitle = product.seoTitle || `${product.name} | ${DEFAULT_METADATA.siteName}`;
  if (!product.seoDescription) {
    product.seoDescription = buildSeoDescription(product.description, DEFAULT_METADATA.description);
  }
  if (product.seoKeywords) {
    product.seoKeywords = buildSeoKeywords(product.seoKeywords);
  } else {
    product.seoKeywords = buildSeoKeywords(undefined, [
      product.name,
      product.category,
      product.subCategory,
      'fine jewelry',
      'elarise',
    ]);
  }
  if (!product.seoTags || !product.seoTags.length) {
    const candidateTags = [product.category, product.subCategory, product.name]
      .map((entry) => (entry ?? '').toLowerCase().replace(/\s+/g, '-'))
      .filter(Boolean);
    product.seoTags = Array.from(new Set(candidateTags));
  }
});

export const allProducts = seedProducts;

export const getProductsByCategory = (category: string, products: Product[] = seedProducts) => {
  if (category === 'all') return products;
  return products.filter((product: Product) => product.category === category);
};

export const getProductsBySubCategory = (
  category: string,
  subCategory: string,
  products: Product[] = seedProducts
) => {
  if (subCategory === 'all') return getProductsByCategory(category, products);
  return products.filter(
    (product: Product) => product.category === category && product.subCategory === subCategory
  );
};

export const searchProducts = (query: string, products: Product[] = seedProducts) => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return products;

  const lowercaseQuery = trimmedQuery.toLowerCase();
  return products.filter((product: Product) =>
    product.name.toLowerCase().includes(lowercaseQuery) ||
    product.description.toLowerCase().includes(lowercaseQuery) ||
    product.category.toLowerCase().includes(lowercaseQuery) ||
    product.subCategory.toLowerCase().includes(lowercaseQuery)
  );
};

export const getProductById = (id: number, products: Product[] = seedProducts) => {
  return products.find((product: Product) => product.id === id);
};