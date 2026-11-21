export const mockCategories = [
  { _id: 'cat1', name: 'Ethnic Wear', slug: 'ethnic-wear' },
  { _id: 'cat2', name: 'Western Wear', slug: 'western-wear' }
];

export const mockProducts = [
  {
    _id: 'prod1',
    name: 'Banarasi Soft Silk Saree',
    slug: 'banarasi-soft-silk-saree',
    description: 'Traditional Banarasi silk saree with gold zari.',
    category: 'Ethnic Wear',
    price: 699,
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'],
    stock: 45
  },
  {
    _id: 'prod2',
    name: 'Anarkali Embroidered Kurti Set',
    slug: 'anarkali-embroidered-kurti-set',
    description: 'Rayon Anarkali kurti with dupatta.',
    category: 'Ethnic Wear',
    price: 1199,
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'],
    stock: 30
  }
];
