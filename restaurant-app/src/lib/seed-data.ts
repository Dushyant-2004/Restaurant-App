import type { MenuItem } from "./types";

export const seedMenu: MenuItem[] = [
  // ============================================================
  // BEST SELLERS
  // ============================================================

  {
    id: "butter-chicken",
    category: "From the Tandoor",
    name: "Butter Chicken",
    description:
      "Velvety roasted tomato and fenugreek gravy with tender charred chicken",
    price: 24,
    tag: "#Signature",
    image:
      "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=900&auto=format&fit=crop&q=85",
    featured: true,
    sortOrder: 1,
    veg: false,
  },

  {
    id: "tandoori-chops",
    category: "From the Tandoor",
    name: "Tandoori Chops",
    description:
      "Grass-fed lamb chops charred in live charcoal tandoor with Kashmiri spices",
    price: 32,
    tag: "#ChefSpecial",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=900&auto=format&fit=crop&q=85",
    featured: true,
    sortOrder: 2,
    veg: false,
  },

  {
    id: "paneer-tikka",
    category: "Vegetarian",
    name: "Paneer Tikka",
    description:
      "Artisan cottage cheese marinated in spiced yogurt, bell peppers & saffron",
    price: 20,
    tag: "#Vegetarian",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900&auto=format&fit=crop&q=85",
    featured: true,
    sortOrder: 3,
    veg: true,
  },

  {
    id: "malabar-prawns",
    category: "Coastal Catch",
    name: "Malabar Prawns",
    description:
      "Jumbo wild tiger prawns simmered in fragrant curry leaves and coconut milk",
    price: 29,
    tag: "#CoastalCatch",
    image:
      "https://images.unsplash.com/photo-1559847844-5315695dadae?w=900&auto=format&fit=crop&q=85",
    featured: true,
    sortOrder: 4,
    veg: false,
  },

  {
    id: "truffle-naan",
    category: "Breads",
    name: "Truffle Naan",
    description:
      "Crispy puffed leavened bread brushed with pure ghee and black winter truffle",
    price: 12,
    tag: "#ArtisanBake",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&auto=format&fit=crop&q=85",
    featured: true,
    sortOrder: 5,
    veg: true,
  },

  // ============================================================
  // STARTERS
  // ============================================================

  {
    id: "seekh-kebab",
    category: "Starters",
    name: "Seekh Kebab",
    description:
      "Hand-minced lamb skewers, roasted onions, mint chutney",
    price: 16,
    tag: null,
    image:
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=900&auto=format&fit=crop&q=85",
    featured: false,
    sortOrder: 10,
    veg: false,
  },

  {
    id: "samosa-chaat",
    category: "Starters",
    name: "Samosa Chaat",
    description:
      "Crushed samosa, tamarind, yogurt, pomegranate, chaat masala",
    price: 13,
    tag: null,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=85",
    featured: false,
    sortOrder: 11,
    veg: true,
  },

  // ============================================================
  // MAINS
  // ============================================================

  {
    id: "lamb-rogan-josh",
    category: "Mains",
    name: "Lamb Rogan Josh",
    description:
      "Kashmiri red chile braise, whole spice, mustard oil",
    price: 28,
    tag: null,
    image:
      "https://images.unsplash.com/photo-1631452180539-96aca7d48617?w=900&auto=format&fit=crop&q=85",
    featured: false,
    sortOrder: 20,
    veg: false,
  },

  {
    id: "dal-makhani",
    category: "Mains",
    name: "Dal Makhani",
    description:
      "Black lentils, butter, cream, slow-simmered overnight",
    price: 18,
    tag: null,
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900&auto=format&fit=crop&q=85",
    featured: false,
    sortOrder: 21,
    veg: true,
  },

  // ============================================================
  // VEGETARIAN
  // ============================================================

  {
    id: "malai-kofta",
    category: "Vegetarian",
    name: "Malai Kofta",
    description:
      "Cashew and paneer dumplings, cardamom cream sauce",
    price: 19,
    tag: null,

    // Reliable Indian-food image.
    image:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=900&auto=format&fit=crop&q=85",

    featured: false,
    sortOrder: 30,
    veg: true,
  },

  // ============================================================
  // BREADS
  // ============================================================

  {
    id: "garlic-naan",
    category: "Breads",
    name: "Garlic Naan",
    description:
      "Charcoal tandoor, roasted garlic, cilantro",
    price: 8,
    tag: null,

    image:
      "https://images.unsplash.com/photo-1628294895950-9805252327bc?w=900&auto=format&fit=crop&q=85",

    featured: false,
    sortOrder: 40,
    veg: true,
  },

  // ============================================================
  // DESSERTS
  // ============================================================

  {
    id: "gulab-jamun",
    category: "Desserts",
    name: "Gulab Jamun",
    description:
      "Warm milk dumplings, saffron syrup, pistachio dust",
    price: 10,
    tag: null,

    image:
      "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?q=80&w=870&auto=format&fit=crop",

    featured: false,
    sortOrder: 50,
    veg: true,
  },
];