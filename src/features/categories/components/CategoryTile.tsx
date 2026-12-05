import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { CategoryDTO } from '../../../types/category.types';
import { getCategoryImage } from '../categoryImages';

export const CategoryArtwork: React.FC<{ category: CategoryDTO; className?: string; loading?: 'lazy' | 'eager' }> = ({ category, className = '', loading = 'lazy' }) => {
  const mappedImage = getCategoryImage(category.categoryName);
  const [source, setSource] = useState<string | null>(mappedImage ?? category.categoryImageUrl ?? null);
  const [usedBackendFallback, setUsedBackendFallback] = useState(!mappedImage);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setSource(mappedImage ?? category.categoryImageUrl ?? null);
    setUsedBackendFallback(!mappedImage);
    setHasFailed(false);
  }, [category.categoryId, category.categoryImageUrl, mappedImage]);

  const handleError = () => {
    if (!usedBackendFallback && category.categoryImageUrl && category.categoryImageUrl !== source) {
      setSource(category.categoryImageUrl);
      setUsedBackendFallback(true);
      return;
    }
    setHasFailed(true);
  };

  return source && !hasFailed ? (
    <img
      src={source}
      alt={`${category.categoryName} category`}
      className={`h-full w-full object-cover transition-transform duration-500 motion-reduce:transition-none ${className}`}
      loading={loading}
      decoding="async"
      onError={handleError}
    />
  ) : (
    <div aria-hidden="true" className={`flex h-full w-full items-center justify-center bg-line text-neutral-400 ${className}`}>
      <ImageOff className="size-7" strokeWidth={1.5} />
    </div>
  );
};

interface CategoryTileProps {
  category: CategoryDTO;
  selected?: boolean;
  onClick: (categoryId: number) => void;
}

export const CategoryTile: React.FC<CategoryTileProps> = ({ category, selected = false, onClick }) => (
  <button
    type="button"
    aria-label={`Shop ${category.categoryName}`}
    aria-pressed={selected}
    onClick={() => onClick(category.categoryId)}
    className={`group w-36 shrink-0 snap-start rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:w-40 ${selected ? 'ring-2 ring-brand-600 ring-offset-2' : ''}`}
  >
    <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-line">
      <CategoryArtwork category={category} className="group-hover:scale-[1.04]" />
    </span>
    <span className="mt-2 block truncate text-sm font-medium text-neutral-800 transition-colors group-hover:text-brand-700">
      {category.categoryName}
    </span>
  </button>
);
