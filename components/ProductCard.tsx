import React from 'react';
import { Product } from '../types';
import { Heart, Layers, Tag, Eye } from 'lucide-react';

interface ProductCardProps {
  id?: string;
  product: Product;
  onClick: (product: Product) => void;
  onEdit?: (product: Product) => void; // Kept interface but removed UI trigger for cleaner look as requested
  onTagClick?: (tag: string) => void;
  isLiked?: boolean;
  onLike?: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  id, 
  product, 
  onClick, 
  onTagClick, 
  isLiked = false, 
  onLike 
}) => {

  const handleTagClick = (e: React.MouseEvent, tag: string) => {
    e.stopPropagation();
    if (onTagClick) onTagClick(tag);
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onLike) onLike(product.id);
  };

  // Determine which image to show
  const displayImage = product.images && product.images.length > 0 ? product.images[0] : product.imageUrl;
  const imageCount = product.images ? product.images.length : 1;

  // Merge tags
  const sociologyTags = product.sociologyTags || [];
  const regularTags = product.tags || [];
  const allDisplayTags = Array.from(new Set([...sociologyTags, ...regularTags]));

  return (
    <div 
      role="button" // This triggers the global click SFX
      className="group bg-neutral-900 rounded-3xl overflow-hidden shadow-lg shadow-black/50 transition-all duration-500 cursor-pointer border border-neutral-800 hover:border-neutral-600 hover:shadow-2xl hover:shadow-black flex flex-col relative"
      onClick={() => onClick(product)}
    >
      <div className="relative aspect-square overflow-hidden bg-neutral-950 shrink-0">
        <img 
          src={displayImage} 
          alt={product.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
        />
        
        {/* Overlay gradient for text readability if needed */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent opacity-60"></div>
        
        {imageCount > 1 && (
          <div className="absolute top-3 left-3 bg-black/60 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md z-10 border border-white/10">
            <Layers size={12} /> {imageCount}
          </div>
        )}

        {/* Action Buttons: Only Heart Remains */}
        <div className="absolute top-3 right-3 z-20">
             <button 
                onClick={handleLikeClick}
                className={`p-2 rounded-full backdrop-blur-md transition-all duration-300 border ${
                  isLiked 
                    ? 'bg-red-500/20 text-red-500 border-red-500/50' 
                    : 'bg-black/60 text-neutral-400 border-white/10 hover:bg-white hover:text-black opacity-0 group-hover:opacity-100'
                }`}
                title="收藏展品"
             >
                <Heart size={20} className={isLiked ? "fill-current" : ""} />
             </button>
        </div>
      </div>
      
      {/* Apply ID here for tutorial targeting */}
      <div id={id} className="p-5 flex flex-col flex-1 relative z-10 border-t border-white/5">
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {allDisplayTags.map((tag, i) => {
             const isSociology = sociologyTags.includes(tag);
             // Add ID specifically for the tutorial tag step (first tag of the tutorial card)
             const tagId = (id && i === 0) ? 'tutorial-first-tag' : undefined;
             
             return (
                <span 
                    key={i}
                    id={tagId}
                    onClick={(e) => handleTagClick(e, tag)}
                    className={`text-[10px] px-2.5 py-1 rounded-md font-bold flex items-center gap-1 hover:brightness-125 transition-all cursor-pointer border ${
                        isSociology 
                        ? 'bg-neutral-800 text-neutral-300 border-neutral-600' 
                        : 'bg-neutral-900 text-neutral-500 border-neutral-800'
                    }`}
                >
                <Tag size={10} /> {tag}
                </span>
             );
          })}
        </div>
        
        <div className="mt-auto">
            <h3 className="font-bold text-white text-lg mb-1 truncate tracking-wide">{product.title}</h3>
            <div className="flex items-center justify-between mt-3">
                <span className="text-[10px] font-bold text-neutral-500 border border-neutral-800 px-2 py-0.5 rounded uppercase tracking-wider">
                    NOT FOR SALE
                </span>
                <button className="text-neutral-400 hover:text-white transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-wider group-hover:translate-x-1 duration-300">
                    View Exhibit <Eye size={12} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};