const MERCHANT_API = 'http://localhost:4001';

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    category: string;
    brand: string;
    image: string;
    rating: number;
    reviewCount: number;
    specs: Record<string, string>;
    tags: string[];
    inStock: boolean;
}

export interface ProductsResponse {
    count: number;
    products: Product[];
}

export interface ProductDetailResponse {
    product: Product;
    similar: Product[];
}

export async function fetchProducts(params?: {
    category?: string;
    brand?: string;
    maxPrice?: number;
    minPrice?: number;
}): Promise<ProductsResponse> {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.brand) searchParams.set('brand', params.brand);
    if (params?.maxPrice) searchParams.set('max_price', String(params.maxPrice));
    if (params?.minPrice) searchParams.set('min_price', String(params.minPrice));

    const url = `${MERCHANT_API}/products${searchParams.toString() ? '?' + searchParams : ''}`;
    const res = await fetch(url);
    return res.json();
}

export async function searchProducts(query: string, maxPrice?: number): Promise<ProductsResponse> {
    const searchParams = new URLSearchParams({ q: query });
    if (maxPrice) searchParams.set('max_price', String(maxPrice));

    const res = await fetch(`${MERCHANT_API}/products/search?${searchParams}`);
    return res.json();
}

export async function fetchProduct(id: string): Promise<ProductDetailResponse> {
    const res = await fetch(`${MERCHANT_API}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
}

export async function fetchCategories(): Promise<{ categories: string[] }> {
    const res = await fetch(`${MERCHANT_API}/products/categories`);
    return res.json();
}

export async function fetchBrands(): Promise<{ brands: string[] }> {
    const res = await fetch(`${MERCHANT_API}/products/brands`);
    return res.json();
}
