import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, X, ZoomIn } from 'lucide-react';
import type { ProductDTO } from '../../../types/product.types';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { useAddToCart } from '../../cart/hooks/useCart';
import { useAuth } from '../../auth/hooks/useAuth';

interface ProductDetailModalProps {
  product: ProductDTO | null;
  onClose: () => void;
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [addQuantity, setAddQuantity] = useState(1);
  const [cartFeedback, setCartFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const addToCart = useAddToCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const viewerCloseRef = useRef<HTMLButtonElement>(null);
  const imageZoomRef = useRef<HTMLButtonElement>(null);
  const imageViewerOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  imageViewerOpenRef.current = isImageViewerOpen;

  useEffect(() => {
    setActiveImgIndex(0);
    setAddQuantity(1);
    setCartFeedback(null);
    setIsImageViewerOpen(false);
    addToCart.reset();
  }, [product?.productId]);

  useEffect(() => {
    if (!product) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (imageViewerOpenRef.current) setIsImageViewerOpen(false);
        else onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusableElements = imageViewerOpenRef.current && viewerCloseRef.current
        ? [viewerCloseRef.current]
        : Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ) ?? []);
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [product?.productId]);

  useEffect(() => {
    if (isImageViewerOpen) viewerCloseRef.current?.focus();
    else if (product && document.activeElement === document.body) imageZoomRef.current?.focus();
  }, [isImageViewerOpen, product]);

  if (!product) return null;

  const images = product.images || [];
  const activeImg = images[activeImgIndex] || images[0];
  const hasDiscount = product.discount > 0;
  const isOutOfStock = product.quantity <= 0;

  const handleAddToCart = () => {
    setCartFeedback(null);
    if (!isAuthenticated) {
      navigate('/auth', {
        state: {
          from: { pathname: location.pathname, search: location.search, hash: location.hash },
          pendingCartAction: { productId: product.productId, quantity: addQuantity },
        },
      });
      return;
    }
    addToCart.mutate(
      { productId: product.productId, quantity: addQuantity },
      {
        onSuccess: () => setCartFeedback({ type: 'success', message: `${addQuantity} ${addQuantity === 1 ? 'item' : 'items'} added to your cart.` }),
        onError: (error) => setCartFeedback({ type: 'error', message: error.message }),
      },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={dialogRef}
        className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white text-neutral-950 shadow-[0_24px_80px_rgba(0,0,0,0.22)] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
      >
        <div aria-hidden={isImageViewerOpen} className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-7">
          <p className="text-xs font-medium text-neutral-500">
            {product.categoryName || 'Product'}{product.storeName ? ` · ${product.storeName}` : ''}
          </p>
          <button ref={closeButtonRef} type="button" onClick={onClose} className="flex size-9 items-center justify-center rounded-full text-neutral-600 transition hover:bg-line hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" aria-label="Close product details">
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div aria-hidden={isImageViewerOpen} className="flex-1 overflow-y-auto px-5 pb-7 sm:px-7">
          <div className="grid grid-cols-1 gap-7 py-5 md:grid-cols-2 md:gap-10">
            <div>
              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl bg-line">
                {activeImg ? (
                  <>
                    <img src={activeImg.imageUrl} alt={activeImg.altText || product.productName} className="h-full w-full object-cover transition-opacity duration-300" />
                    <button ref={imageZoomRef} type="button" onClick={() => setIsImageViewerOpen(true)} aria-label={`View full screen image of ${product.productName}`} className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full border border-white/80 bg-white/90 text-neutral-800 shadow-sm transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                      <ZoomIn className="size-4" aria-hidden="true" />
                    </button>
                  </>
                ) : <span className="text-sm text-neutral-500">Image unavailable</span>}
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Product images">
                  {images.map((image, index) => (
                    <button key={image.productImageId || index} type="button" onClick={() => setActiveImgIndex(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={activeImgIndex === index} className={`size-16 shrink-0 overflow-hidden rounded-lg border bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${activeImgIndex === index ? 'border-brand-600 ring-1 ring-brand-600' : 'border-neutral-200'}`}>
                      <img src={image.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">{product.categoryName || 'Avenquo marketplace'}</p>
              <h2 id="product-detail-title" className="mt-2 text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">{product.productName}</h2>
              <p className="mt-2 text-xs text-neutral-500">SKU {product.sku}</p>

              <p className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-xl font-semibold tabular-nums">{formatPrice(Number(product.specialPrice))}</span>
                {hasDiscount && <span className="text-sm tabular-nums text-neutral-500 line-through">{formatPrice(Number(product.price))}</span>}
                {hasDiscount && <span className="text-xs font-semibold text-brand-700">{Math.round(product.discount)}% off</span>}
              </p>

              <dl className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200 text-sm">
                <div className="flex justify-between gap-6 py-3"><dt className="text-neutral-500">Availability</dt><dd className="text-right font-medium">{isOutOfStock ? 'Sold out' : 'In stock'}</dd></div>
                <div className="flex justify-between gap-6 py-3"><dt className="text-neutral-500">Returns</dt><dd className="text-right font-medium">{product.isReturnable ? `${product.returnWindowDays || 7} days` : 'Not returnable'}</dd></div>
                {product.storeName && <div className="flex justify-between gap-6 py-3"><dt className="text-neutral-500">Sold by</dt><dd className="text-right font-medium">{product.storeName}</dd></div>}
              </dl>

              {product.shortDescription && <p className="mt-5 text-sm leading-relaxed text-neutral-700">{product.shortDescription}</p>}
              {product.description && <div className="mt-6 border-t border-neutral-200 pt-5"><h3 className="text-sm font-semibold">Product details</h3><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-600">{product.description}</p></div>}

              <div className="mt-7 border-t border-neutral-200 pt-5">
                <div className="flex items-center justify-between gap-4">
                  <div><p className="text-sm font-medium">Quantity</p><p className="mt-1 text-xs text-neutral-500">{isOutOfStock ? 'Currently unavailable' : `${product.quantity} available`}</p></div>
                  <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white" role="group" aria-label="Select quantity">
                    <button type="button" onClick={() => setAddQuantity((current) => Math.max(1, current - 1))} disabled={isOutOfStock || addQuantity <= 1 || addToCart.isPending} aria-label="Decrease quantity" className="flex size-10 items-center justify-center rounded-l-lg text-neutral-700 transition hover:bg-line hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"><Minus className="size-4" aria-hidden="true" /></button>
                    <span className="min-w-10 text-center text-sm font-semibold tabular-nums" aria-live="polite">{addQuantity}</span>
                    <button type="button" onClick={() => setAddQuantity((current) => Math.min(product.quantity, current + 1))} disabled={isOutOfStock || addQuantity >= product.quantity || addToCart.isPending} aria-label="Increase quantity" className="flex size-10 items-center justify-center rounded-r-lg text-neutral-700 transition hover:bg-line hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"><Plus className="size-4" aria-hidden="true" /></button>
                  </div>
                </div>
                <Button fullWidth className="mt-4 min-h-12" disabled={isOutOfStock} isLoading={addToCart.isPending} onClick={handleAddToCart}>
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  {isOutOfStock ? 'Out of stock' : 'Add to cart'}
                </Button>
                {cartFeedback?.type === 'error' && <div className="mt-3" role="alert"><Alert type="error" message={cartFeedback.message} /></div>}
                {cartFeedback?.type === 'success' && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-200 bg-[#f5f8ff] px-3 py-2" role="status"><span className="text-xs font-medium text-neutral-800">{cartFeedback.message}</span><Link to="/cart" className="text-xs font-semibold text-brand-700 underline underline-offset-2">View cart</Link></div>}
              </div>
            </div>
          </div>
        </div>

        {isImageViewerOpen && activeImg && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-950/95 p-4 sm:p-8" role="group" aria-label="Full screen product image" onClick={() => setIsImageViewerOpen(false)}>
            <button ref={viewerCloseRef} type="button" onClick={() => setIsImageViewerOpen(false)} aria-label="Close full screen image" className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><X className="size-5" aria-hidden="true" /></button>
            <img src={activeImg.imageUrl} alt={activeImg.altText || product.productName} className="max-h-full max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
          </div>
        )}
      </div>
    </div>
  );
};
