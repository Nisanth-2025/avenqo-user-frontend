const imageUrl = (photoId: string) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=84`;

const categoryImages: Record<string, string> = {
  automotiveaccessories: imageUrl('photo-1493238792000-8113da705763'),
  bagsbackpacks: imageUrl('photo-1553062407-98eeb64c6a62'),
  beddingbath: imageUrl('photo-1631049307264-da0ec9d70304'),
  booksstationery: imageUrl('photo-1544947950-fa07a98d237f'),
  camerasphotography: imageUrl('photo-1516035069371-29a1b244cc32'),
  cookwarekitchenware: imageUrl('photo-1556911220-bff31c812dba'),
  fitnessgymequipment: imageUrl('photo-1534438327276-14e5300c3a48'),
  footwear: imageUrl('photo-1542291026-7eec264c27ff'),
  furniture: imageUrl('photo-1555041469-a586c61ea9bc'),
  headphonesaudio: imageUrl('photo-1505740420928-5e560c06d30e'),
  homedecor: imageUrl('photo-1600210492486-724fe5c67fb0'),
  jewelry: imageUrl('photo-1611652022419-a9419f74343d'),
  kitchenappliances: imageUrl('photo-1556911261-6bd341186b2f'),
  laptops: imageUrl('photo-1496181133206-80ce9b88a853'),
  makeupcosmetics: imageUrl('photo-1522335789203-aabd1fc54bc9'),
  mensclothing: imageUrl('photo-1516257984-b1b4d707412e'),
  perfumesfragrances: imageUrl('photo-1594035910387-fea47794261f'),
  petsupplies: imageUrl('photo-1450778869180-41d0601e046e'),
  skincare: imageUrl('photo-1556228578-0d85b1a4d571'),
  smartphones: imageUrl('photo-1511707171634-5f897ff02aa9'),
  sportsoutdoor: imageUrl('photo-1461896836934-ffe607ba8211'),
  sunglasses: imageUrl('photo-1511499767150-a48a237f0083'),
  tablets: imageUrl('photo-1544244015-0df4b3ffc6b0'),
  watch: imageUrl('photo-1523275335684-37898b6baf30'),
  womensclothing: imageUrl('photo-1539109136881-3be0616acf4b'),
};

export function normalizeCategoryName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function getCategoryImage(categoryName: string) {
  return categoryImages[normalizeCategoryName(categoryName)];
}
