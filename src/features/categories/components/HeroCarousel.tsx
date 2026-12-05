import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CategoryDTO } from '../../../types/category.types';
import { normalizeCategoryName } from '../categoryImages';
import { CategoryArtwork } from './CategoryTile';

const preferredCategories = ['smartphones', 'womensclothing', 'homedecor', 'watch'];

function slideTitle(name: string) {
  switch (normalizeCategoryName(name)) {
    case 'smartphones': return 'Your everyday, upgraded.';
    case 'womensclothing': return 'Find your signature style.';
    case 'homedecor': return 'Make space feel yours.';
    case 'watch': return 'Details made to last.';
    default: return `Explore ${name}.`;
  }
}

export const HeroCarousel: React.FC<{
  categories: CategoryDTO[];
  onSelectCategory: (categoryId: number) => void;
}> = ({ categories, onSelectCategory }) => {
  const slides = useMemo(() => {
    const preferred = preferredCategories
      .map((name) => categories.find((category) => normalizeCategoryName(category.categoryName) === name))
      .filter((category): category is CategoryDTO => Boolean(category));
    const remaining = categories.filter((category) => !preferred.some((item) => item.categoryId === category.categoryId));
    return [...preferred, ...remaining].slice(0, 4);
  }, [categories]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isVisible, setIsVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback((index: number) => {
    setActiveIndex((index + slides.length) % slides.length);
  }, [slides.length]);
  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const previous = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (activeIndex >= slides.length) setActiveIndex(0);
  }, [activeIndex, slides.length]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const update = () => setIsVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || isHovered || hasFocus || !isVisible || reducedMotion) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [hasFocus, isHovered, isVisible, reducedMotion, slides.length]);

  if (slides.length === 0) return null;
  const category = slides[activeIndex] ?? slides[0];
  if (!category) return null;
  const title = slideTitle(category.categoryName);

  return (
    <section
      aria-label="Featured categories"
      aria-roledescription="carousel"
      className="group relative isolate min-h-[390px] overflow-hidden rounded-2xl bg-neutral-900 text-white sm:min-h-[450px] lg:min-h-[490px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
      }}
      onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const endX = event.changedTouches.item(0)?.clientX;
        if (endX === undefined) return;
        const delta = endX - touchStartX.current;
        if (Math.abs(delta) > 45) delta < 0 ? next() : previous();
        touchStartX.current = null;
      }}
    >
      <div key={category.categoryId} className="absolute inset-0 animate-[hero-fade-in_500ms_ease-out_both] motion-reduce:animate-none">
        <CategoryArtwork category={category} loading="eager" className="object-cover object-center" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-neutral-950/85 via-neutral-950/45 to-neutral-950/10" />

      <div className="relative flex min-h-[390px] flex-col justify-between px-6 py-7 sm:min-h-[450px] sm:px-10 sm:py-9 lg:min-h-[490px] lg:px-14">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Discover Avenquo</p>
          <p className="rounded-full border border-white/35 bg-neutral-950/15 px-3 py-1.5 text-xs text-white/90 backdrop-blur-sm">
            {String(activeIndex + 1).padStart(2, '0')} <span className="mx-1 text-white/50">/</span> {String(slides.length).padStart(2, '0')}
          </p>
        </div>

        <div key={`copy-${category.categoryId}`} className="max-w-2xl pb-8 animate-[hero-copy-in_500ms_ease-out_both] motion-reduce:animate-none">
          <p className="mb-3 text-sm font-medium text-white/80">{category.categoryName}</p>
          <h1 className="max-w-xl text-balance font-display text-4xl leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
            Discover the latest in {category.categoryName.toLowerCase()} at Avenquo.
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory(category.categoryId)}
            className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 active:translate-y-px"
          >
            Shop {category.categoryName}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="absolute bottom-7 right-6 flex items-center gap-2 sm:bottom-9 sm:right-10 lg:right-14">
          <div className="mr-2 hidden items-center gap-2 sm:flex">
            {slides.map((item, index) => (
              <button
                key={item.categoryId}
                type="button"
                aria-label={`Go to slide ${index + 1}: ${item.categoryName}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => goTo(index)}
                className={`h-1.5 rounded-full transition-[width,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${index === activeIndex ? 'w-8 bg-white' : 'w-3 bg-white/45 hover:bg-white/75'}`}
              />
            ))}
          </div>
          <button type="button" onClick={previous} aria-label="Previous featured category" className="flex size-10 items-center justify-center rounded-full border border-white/40 bg-neutral-950/15 text-white backdrop-blur-sm transition hover:bg-neutral-950/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={next} aria-label="Next featured category" className="flex size-10 items-center justify-center rounded-full border border-white/40 bg-neutral-950/15 text-white backdrop-blur-sm transition hover:bg-neutral-950/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
