import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { UserNavbar } from '../components/navigation/UserNavbar';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useCategories } from '../features/categories/hooks/useCategories';
import { CategoryTile } from '../features/categories/components/CategoryTile';
import { HeroCarousel } from '../features/categories/components/HeroCarousel';
import { useAddToCart } from '../features/cart/hooks/useCart';
import { useBrowseProducts } from '../features/products/hooks/useProducts';
import { ProductCard } from '../features/products/components/ProductCard';
import { ProductDetailModal } from '../features/products/components/ProductDetailModal';
import { ProductDTO, ProductQueryParams } from '../types/product.types';

type PendingCartAction = { productId: number; quantity: number };
type AuthNavigationState = { pendingCartAction?: PendingCartAction };

const newestProductsParams: ProductQueryParams = {
  pageNumber: 0,
  pageSize: 4,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const catalogRef = useRef<HTMLElement>(null);
  const handledPendingActionRef = useRef<string | null>(null);
  const { isAuthenticated } = useAuth();
  const addToCart = useAddToCart();
  const [cartFeedback, setCartFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') ? Number(searchParams.get('category')) : null;
  const [keyword, setKeyword] = useState(queryParam);
  const [draft, setDraft] = useState(queryParam);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(categoryParam);
  const [queryParams, setQueryParams] = useState<ProductQueryParams>({
    pageNumber: 0,
    pageSize: 12,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);

  useEffect(() => {
    setKeyword(queryParam);
    setDraft(queryParam);
    setSelectedCategoryId(categoryParam);
  }, [queryParam, categoryParam]);

  useEffect(() => {
    if (location.hash !== '#search') return;
    const frame = window.requestAnimationFrame(() => {
      const selector = window.matchMedia('(max-width: 767px)').matches ? '#store-search-mobile' : '#store-search';
      document.querySelector<HTMLInputElement>(selector)?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash]);

  const authNavigationState = location.state as AuthNavigationState | null;
  const pendingCartAction = authNavigationState?.pendingCartAction;
  useEffect(() => {
    if (!isAuthenticated || !pendingCartAction) return;
    const actionKey = `${pendingCartAction.productId}:${pendingCartAction.quantity}`;
    if (handledPendingActionRef.current === actionKey) return;
    handledPendingActionRef.current = actionKey;
    const currentUrl = `${location.pathname}${location.search}${location.hash}`;
    navigate(currentUrl, { replace: true, state: null });
    addToCart.mutate(pendingCartAction, {
      onSuccess: () => setCartFeedback({ tone: 'success', message: 'Your item was added to your cart.' }),
      onError: (error) => setCartFeedback({ tone: 'error', message: error.message }),
    });
  }, [addToCart, isAuthenticated, location.hash, location.pathname, location.search, navigate, pendingCartAction]);

  const { data: categoryData, isLoading: categoriesLoading } = useCategories({
    pageSize: 50,
    sortBy: 'categoryName',
    sortOrder: 'asc',
  });
  const {
    data: productData,
    isLoading: productsLoading,
    isFetching,
    isError: productsError,
    error: productsQueryError,
    refetch: refetchProducts,
  } = useBrowseProducts({ keyword: keyword || undefined, categoryId: selectedCategoryId, params: queryParams });
  const newestProductsQuery = useBrowseProducts({ params: newestProductsParams });

  const handleSearch = (term: string) => {
    setKeyword(term);
    setDraft(term);
    setQueryParams((previous) => ({ ...previous, pageNumber: 0 }));
    const nextParams = new URLSearchParams(searchParams);
    if (term) nextParams.set('q', term);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  const handleSelectCategory = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setKeyword('');
    setDraft('');
    setQueryParams((previous) => ({ ...previous, pageNumber: 0 }));
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    if (categoryId) nextParams.set('category', String(categoryId));
    else nextParams.delete('category');
    setSearchParams(nextParams, { replace: true });
    window.requestAnimationFrame(() => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const handleClearAllFilters = () => {
    setKeyword('');
    setDraft('');
    setSelectedCategoryId(null);
    setQueryParams((previous) => ({ ...previous, pageNumber: 0 }));
    setSearchParams({}, { replace: true });
  };

  const categories = categoryData?.content || [];
  const products = productData?.content || [];
  const newArrivals = newestProductsQuery.data?.content || [];
  const totalElements = productData?.totalElements || 0;
  const totalPages = productData?.totalPages || 1;
  const currentPage = productData?.pageNumber || 0;
  const activeCategory = categories.find((category) => category.categoryId === selectedCategoryId);
  const browsingCatalog = !keyword && !selectedCategoryId;
  const sectionTitle = keyword ? `Results for “${keyword}”` : activeCategory?.categoryName || 'Shop all products';

  return (
    <div className="min-h-screen bg-canvas text-neutral-950">
      <UserNavbar onSearch={handleSearch} searchValue={draft} />

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-8 sm:pt-8 sm:pb-16">
        {cartFeedback && (
          <div className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${cartFeedback.tone === 'success' ? 'border-brand-200 bg-white text-neutral-800' : 'border-red-200 bg-red-50 text-red-800'}`} role={cartFeedback.tone === 'error' ? 'alert' : 'status'}>
            <p>{cartFeedback.message}</p>
            {cartFeedback.tone === 'success' && <button type="button" onClick={() => navigate('/cart')} className="shrink-0 font-semibold text-brand-700 underline underline-offset-2">View cart</button>}
            <button type="button" onClick={() => setCartFeedback(null)} aria-label="Dismiss message" className="flex size-8 items-center justify-center rounded-full text-current opacity-70 hover:bg-black/5"><span aria-hidden="true">×</span></button>
          </div>
        )}

        {browsingCatalog && !categoriesLoading && categories.length > 0 && (
          <div className="mb-7 sm:mb-10">
            <HeroCarousel categories={categories} onSelectCategory={handleSelectCategory} />
          </div>
        )}

        <section id="categories" aria-labelledby="categories-heading" className="scroll-mt-28">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Find your next favorite</p>
              <h2 id="categories-heading" className="mt-1 text-xl font-semibold tracking-tight text-neutral-950 sm:text-2xl">Shop by category</h2>
            </div>
            {selectedCategoryId && <button type="button" onClick={handleClearAllFilters} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-brand-700"><RotateCcw className="size-3.5" aria-hidden="true" /> All categories</button>}
          </div>

          {categoriesLoading ? (
            <div className="flex snap-x gap-4 overflow-hidden pb-2" aria-label="Loading categories" aria-busy="true">
              {Array.from({ length: 5 }).map((_, index) => <div key={index} className="w-36 shrink-0 sm:w-40"><div className="aspect-[4/3] animate-pulse rounded-xl bg-[#e9ebef]" /><div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-[#e9ebef]" /></div>)}
            </div>
          ) : categories.length > 0 ? (
            <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto pb-3" role="list" aria-label="All product categories">
              {categories.map((category) => <div role="listitem" key={category.categoryId}><CategoryTile category={category} selected={selectedCategoryId === category.categoryId} onClick={handleSelectCategory} /></div>)}
            </div>
          ) : (
            <div className="rounded-xl border border-neutral-200 bg-white px-4 py-5 text-sm text-neutral-600" role="status">Categories are temporarily unavailable. You can still browse all products below.</div>
          )}
        </section>

        {browsingCatalog && (
          <section id="new-arrivals" aria-labelledby="new-arrivals-heading" className="mt-9 scroll-mt-28 sm:mt-12">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Just added</p>
                <h2 id="new-arrivals-heading" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">New arrivals</h2>
                <p className="mt-1 text-sm text-neutral-500">Recently added products, newest first.</p>
              </div>
              <button type="button" onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="shrink-0 text-sm font-semibold text-neutral-700 transition hover:text-brand-700">View all</button>
            </div>
            {newestProductsQuery.isLoading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-4" aria-busy="true" aria-label="Loading new arrivals">
                {Array.from({ length: 4 }).map((_, index) => <div key={index}><div className="aspect-[4/5] animate-pulse rounded-xl bg-[#e9ebef]" /><div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-[#e9ebef]" /><div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#e9ebef]" /></div>)}
              </div>
            ) : newArrivals.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-4">
                {newArrivals.map((product) => <ProductCard key={product.productId} product={product} onClick={setSelectedProduct} />)}
              </div>
            ) : newestProductsQuery.isError ? (
              <p className="rounded-xl border border-neutral-200 bg-white px-4 py-5 text-sm text-neutral-600" role="status">New arrivals are unavailable right now. Browse the full catalog below.</p>
            ) : null}
          </section>
        )}

        <section ref={catalogRef} id="catalog" aria-labelledby="catalog-heading" className="mt-10 scroll-mt-28 sm:mt-14">
          <div className="mb-5 flex flex-col gap-3 border-b border-neutral-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">The Avenquo edit</p>
              <h2 id="catalog-heading" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{sectionTitle}</h2>
              <p className="mt-1 text-sm text-neutral-500" aria-live="polite">
                {productsLoading ? 'Finding products…' : `${totalElements} ${totalElements === 1 ? 'product' : 'products'}`}
                {isFetching && !productsLoading ? ' · Updating' : ''}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5">
              <SlidersHorizontal className="size-4 text-brand-700" aria-hidden="true" />
              <label className="relative flex items-center gap-2 text-sm text-neutral-600">
                <span className="sr-only">Sort products by</span>
                <select
                  value={`${queryParams.sortBy}-${queryParams.sortOrder}`}
                  onChange={(event) => {
                    const [sortBy, sortOrder] = event.target.value.split('-') as [NonNullable<ProductQueryParams['sortBy']>, NonNullable<ProductQueryParams['sortOrder']>];
                    setQueryParams((previous) => ({ ...previous, sortBy, sortOrder, pageNumber: 0 }));
                  }}
                  className="max-w-[190px] appearance-none bg-transparent py-1 pr-6 text-sm font-medium text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <option value="createdAt-desc">Newest first</option>
                  <option value="createdAt-asc">Oldest first</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="specialPrice-asc">Sale price: low to high</option>
                  <option value="specialPrice-desc">Sale price: high to low</option>
                  <option value="productName-asc">Name: A to Z</option>
                  <option value="productName-desc">Name: Z to A</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-0 size-4 text-neutral-500" aria-hidden="true" />
              </label>
            </div>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: 8 }).map((_, index) => <div key={index}><div className="aspect-[4/5] animate-pulse rounded-xl bg-[#e9ebef]" /><div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-[#e9ebef]" /><div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#e9ebef]" /></div>)}
            </div>
          ) : productsError && products.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-8 text-center" role="alert">
              <p className="text-base font-semibold text-neutral-900">Products could not be loaded</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">{productsQueryError instanceof Error ? productsQueryError.message : 'The product service is temporarily unavailable. Please try again.'}</p>
              <button type="button" disabled={isFetching} onClick={() => void refetchProducts()} className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50">{isFetching ? 'Trying again…' : 'Try again'}</button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-14 text-center">
              <p className="text-base font-semibold text-neutral-900">Nothing matches this view.</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">{keyword ? `No active products matched “${keyword}”. Try another search or clear your filters.` : 'There are no active products in this part of the catalog.'}</p>
              {(keyword || selectedCategoryId) && <button type="button" onClick={handleClearAllFilters} className="mt-5 text-sm font-semibold text-brand-700 underline underline-offset-4">Clear filters</button>}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => <ProductCard key={product.productId} product={product} onClick={setSelectedProduct} />)}
            </div>
          )}

          {productData && totalElements > 0 && totalPages > 1 && (
            <nav aria-label="Product pages" className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-4 text-sm">
              <p className="text-sm text-neutral-500">Page {currentPage + 1} of {totalPages}</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={currentPage === 0 || isFetching} onClick={() => setQueryParams((previous) => ({ ...previous, pageNumber: Math.max(0, (previous.pageNumber ?? 0) - 1) }))} className="min-h-10 rounded-full px-4 font-medium text-neutral-700 transition hover:bg-white disabled:cursor-not-allowed disabled:text-neutral-300">Previous</button>
                <button type="button" disabled={productData.lastPage || isFetching} onClick={() => setQueryParams((previous) => ({ ...previous, pageNumber: (previous.pageNumber ?? 0) + 1 }))} className="min-h-10 rounded-full bg-white px-4 font-medium text-neutral-700 transition hover:text-brand-700 disabled:cursor-not-allowed disabled:text-neutral-300">Next</button>
              </div>
            </nav>
          )}
        </section>
      </main>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};

export default HomePage;
