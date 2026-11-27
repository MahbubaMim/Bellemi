export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  subcategories?: {
    name: string;
    slug: string;
    isFeatured?: boolean;
    badge?: string;
  }[];
}

export const CATEGORIES_DATA: CategoryItem[] = [
  {
    id: "bags",
    name: "Bags",
    slug: "bags",
    description: "Handcrafted pure leather & statement handbags designed for everyday elegance.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      {
        name: "Pure Leather Bags (Original/Genuine Leather)",
        slug: "pure-leather-bags",
        badge: "100% Genuine",
        isFeatured: true,
      },
      { name: "Handbags", slug: "handbags" },
      { name: "Shoulder Bags", slug: "shoulder-bags" },
      { name: "Tote Bags", slug: "tote-bags" },
      { name: "Clutches & Evening Bags", slug: "clutches-evening-bags" },
      { name: "Backpacks", slug: "backpacks" },
      { name: "Wallets & Purses", slug: "wallets-purses" },
    ],
  },
  {
    id: "winter-collection",
    name: "Winter Collection",
    slug: "winter-collection",
    description: "Cozy knits, cashmere blends, and tailored outerwear in soft blush and earthy tones.",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      { name: "Sweaters & Cardigans", slug: "sweaters-cardigans" },
      { name: "Coats & Jackets", slug: "coats-jackets" },
      { name: "Shawls & Scarves", slug: "shawls-scarves" },
      { name: "Hoodies & Sweatshirts", slug: "hoodies-sweatshirts" },
      { name: "Winter Accessories", slug: "winter-accessories" },
    ],
  },
  {
    id: "dresses-ethnic",
    name: "Dresses & Ethnic Wear",
    slug: "dresses-ethnic-wear",
    description: "Exquisite silks, chiffons, contemporary cuts, and timeless heritage silhouettes.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      { name: "Casual Dresses", slug: "casual-dresses" },
      { name: "Party Dresses", slug: "party-dresses" },
      { name: "Kurtis & Tunics", slug: "kurtis-tunics" },
      { name: "Sarees", slug: "sarees" },
      { name: "Three-piece / Salwar sets", slug: "three-piece-salwar-sets" },
    ],
  },
  {
    id: "tops-bottoms",
    name: "Tops & Bottoms",
    slug: "tops-bottoms",
    description: "Effortless everyday styling essentials with feminine silhouettes and premium fabrics.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      { name: "Tops & Blouses", slug: "tops-blouses" },
      { name: "Jeans/Pants/Skirts", slug: "jeans-pants-skirts" },
    ],
  },
  {
    id: "footwear",
    name: "Footwear",
    slug: "footwear",
    description: "Comfortable chic mules, ballet flats, and artisanal leather sandals.",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      { name: "Flats & Mules", slug: "flats-mules" },
      { name: "Leather Sandals", slug: "leather-sandals" },
      { name: "Heels & Pumps", slug: "heels-pumps" },
    ],
  },
  {
    id: "accessories",
    name: "Accessories",
    slug: "accessories",
    description: "Curated accents to elevate every ensemble, from delicate gold jewelry to pure silk hijabs.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
    subcategories: [
      { name: "Jewelry", slug: "jewelry" },
      { name: "Belts", slug: "belts" },
      { name: "Sunglasses", slug: "sunglasses" },
      { name: "Scarves/Hijabs", slug: "scarves-hijabs" },
    ],
  },
  {
    id: "new-arrivals",
    name: "New Arrivals",
    slug: "new-arrivals",
    description: "The latest curated drops from our seasonal seasonal collection.",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "sale",
    name: "Sale",
    slug: "sale",
    description: "Special limited-time archival pricing on beloved store styles.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
  },
];
