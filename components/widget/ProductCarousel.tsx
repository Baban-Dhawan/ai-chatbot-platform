'use client';

import { ExternalLink, ShoppingBag } from 'lucide-react';

export interface Product {
  id: string;
  title: string;
  price: string;
  imageUrl: string;
  productUrl: string;
  badge?: string;
}

export interface ProductCarouselProps {
  products: Product[];
  onSelectProduct?: (product: Product) => void;
}

export function ProductCarousel({ products, onSelectProduct }: ProductCarouselProps) {
  if (!products || products.length === 0) return null;

  return (
    <div className="my-3 space-y-1.5">
      <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-slate-200 snap-x">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="snap-start shrink-0 w-48 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:border-indigo-400 transition-all flex flex-col justify-between"
          >
            {/* Image Container */}
            <div className="relative h-28 bg-slate-100 overflow-hidden group">
              <img
                src={prod.imageUrl || 'https://via.placeholder.com/150'}
                alt={prod.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {prod.badge && (
                <span className="absolute top-2 left-2 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
                  {prod.badge}
                </span>
              )}
            </div>

            {/* Content Details */}
            <div className="p-2.5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                  {prod.title}
                </h4>
                <p className="text-xs font-extrabold text-indigo-600 mt-1">{prod.price}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                <a
                  href={prod.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 bg-slate-900 hover:bg-indigo-600 text-white text-[11px] font-semibold rounded-md transition-colors cursor-pointer"
                  onClick={() => onSelectProduct?.(prod)}
                >
                  <ShoppingBag className="w-3 h-3" />
                  View
                  <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}