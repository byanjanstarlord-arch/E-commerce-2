export type Category = { name: string; slug: string; description: string };
export type Collection = Category;
export type Configuration = Record<string, string>;
export type Variant = {
  id: string;
  sku: string;
  name: string;
  color: string;
  image: string;
  price_delta: string;
  stock: number;
  active: boolean;
};
export type CustomizationOption = {
  key: string;
  label: string;
  values: {
    key: string;
    label: string;
    price_delta: string;
    preview: string;
    available: boolean;
  }[];
};
export type Product = {
  id: string;
  name: string;
  slug: string;
  category: Category;
  collections: Collection[];
  short_description: string;
  description: string;
  price: string;
  currency: string;
  specifications: Record<string, string>;
  features: string[];
  configurable: boolean;
  featured: boolean;
  is_demo: boolean;
  images: { url: string; alt: string }[];
  variants: Variant[];
  options: CustomizationOption[];
  created_at: string;
};
export type Catalog = { count: number; page: number; pages: number; results: Product[] };
export type CartLine = {
  id: string;
  product_id: string;
  slug: string;
  name: string;
  image: string;
  variant_id: string;
  variant_name: string;
  stock: number;
  quantity: number;
  configuration: Configuration;
  unit_price: string;
  line_total: string;
  available: boolean;
};
export type Cart = {
  id: string;
  items: CartLine[];
  count: number;
  subtotal: string;
  shipping: string;
  total: string;
  currency: string;
  is_demo: boolean;
};
export type Profile = { id: number; first_name: string; email: string };
export type Address = {
  id?: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};
export type SavedConfiguration = {
  id: string;
  name: string;
  slug: string;
  variant_id: string;
  configuration: Configuration;
};
export type Order = {
  id: string;
  created_at: string;
  status: string;
  address: Address;
  subtotal: string;
  shipping: string;
  total: string;
  currency: string;
  is_demo: boolean;
  items: {
    snapshot: { name: string; sku: string; variant: string; configuration: Configuration };
    quantity: number;
    unit_price: string;
  }[];
};
