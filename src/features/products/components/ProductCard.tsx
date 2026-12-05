import React, { useState } from 'react';
import { ArrowUpRight, ShoppingCart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useAddToCart } from '../../cart/hooks/useCart';
import { useAuth } from '../../auth/hooks/useAuth';
import type { ProductDTO } from '../../../types/product.types';

interface ProductCardProps {
  product: ProductDTO;
  onClick: (product: ProductDTO) => void;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const addToCart = useAddToCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const primaryImage = product.images?.find((image) => image.primaryImage) || product.images?.[0];
  const hasDiscount = product.discount > 0;
  const isOutOfStock = product.quantity <= 0;

  const handleAddToCart = () => {
    setFeedback(null);
    if (!isAuthenticated) {
      navigate('/auth', {
        state: {
          from: { pathname: location.pathname, search: location.search, hash: location.hash },
          pendingCartAction: { productId: product.productId, quantity: 1 },
        },
      });
      return;
    }
    addToCart.mutate(
      { productId: product.productId, quantity: 1 },
      {
        onSuccess: () => setFeedback({ type: 'success', message: 'Added to your cart.' }),
        onError: (error) => setFeedback({ type: 'error', message: error.message }),
      },
    );
  };

  return (
    <article className="group/card flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_12px_28px_rgba(17,24,39,0.09)] motion-reduce:transition-none motion-reduce:hover:transform-none">
      <div className="relative aspect-[4/5] overflow-hidden bg-line">
        <button type="button" onClick={() => onClick(product)} aria-label={`View ${product.productName}`} className="absolute inset-0 flex h-full w-full items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600">
          {primaryImage ? (
            <img src={primaryImage.imageUrl} alt={primaryImage.altText || product.productName} className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-[1.035] motion-reduce:transition-none" loading="lazy" decoding="async" />
          ) : (
            <span className="text-sm text-neutral-500">Image unavailable</span>
          )}
        </button>
        {hasDiscount && !isOutOfStock && <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-semibold text-white">{Math.round(product.discount)}% off</span>}
        {isOutOfStock && <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-white/90 px-3 py-2 text-xs font-medium text-neutral-700 backdrop-blur-sm">Sold out</span>}
        <button type="button" onClick={() => onClick(product)} aria-label={`View details for ${product.productName}`} className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/90 text-neutral-700 shadow-sm transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 sm:opacity-0 sm:group-hover/card:opacity-100">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:p-4">
        {product.categoryName && <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">{product.categoryName}</p>}
        <button type="button" onClick={() => onClick(product)} className="line-clamp-2 min-h-[2.6em] text-left text-sm font-medium leading-snug text-neutral-900 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:underline focus-visible:underline-offset-2 sm:text-[15px]">{product.productName}</button>
        {product.storeName && <p className="truncate text-xs text-neutral-500">Sold by {product.storeName}</p>}
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-1">
          <span className="text-sm font-semibold tabular-nums text-neutral-950">{formatPrice(Number(product.specialPrice))}</span>
          {hasDiscount && <span className="text-xs tabular-nums text-neutral-500 line-through">{formatPrice(Number(product.price))}</span>}
          <span className="sr-only">{isOutOfStock ? 'Out of stock' : 'In stock'}</span>
        </div>
        <Button type="button" size="sm" fullWidth disabled={isOutOfStock} isLoading={addToCart.isPending} onClick={handleAddToCart} className="mt-1 min-h-10 rounded-lg text-xs">
          <ShoppingCart className="size-4" aria-hidden="true" />
          {isOutOfStock ? 'Out of stock' : addToCart.isPending ? 'Adding…' : 'Add to cart'}
        </Button>
        {feedback?.type === 'error' && <p className="text-xs leading-relaxed text-red-700" role="alert">{feedback.message}</p>}
        {feedback?.type === 'success' && <p className="text-xs leading-relaxed text-brand-700" role="status">{feedback.message} <button type="button" onClick={() => navigate('/cart')} className="font-semibold underline underline-offset-2">View cart</button></p>}
      </div>
    </article>
  );
};
