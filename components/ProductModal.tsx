import React, { useState, useEffect } from 'react';
import { Product, Review } from '../types';
import { X, Star, ChevronLeft, ChevronRight, BookOpen, Tag, MessageCircle, ArrowDownUp, Landmark, Send, PenTool, Loader2 } from 'lucide-react';
import { Button } from './Button';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (productId: string, review: Review) => Promise<void> | void;
  onTagClick?: (tag: string) => void;
}

type SortOption = 'newest' | 'oldest' | 'rating-high' | 'rating-low';

export const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose, onSubmitReview, onTagClick }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  
  // Review form state
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveImageIndex(0);
      setSortOption('newest');
      setRating(0);
      setComment('');
      setVisitorName('');
      setIsSubmitting(false);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const images = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const reviews = product.reviews || [];

  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortOption) {
      case 'newest':
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      case 'oldest':
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      case 'rating-high':
        return b.rating - a.rating;
      case 'rating-low':
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !comment.trim()) return;

    setIsSubmitting(true);
    const newReview: Review = {
        id: `user-${Date.now()}`,
        author: visitorName.trim() || '匿名觀展者',
        avatar: '👀',
        content: comment,
        rating: rating,
        date: new Date().toISOString().split('T')[0],
        type: 'philosophical'
    };

    try {
        await onSubmitReview(product.id, newReview);
        setRating(0);
        setComment('');
        setVisitorName('');
        const reviewSection = document.getElementById('review-section');
        if (reviewSection) {
            reviewSection.scrollIntoView({ behavior: 'smooth' });
        }
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative bg-neutral-900 rounded-[2.5rem] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] border border-neutral-700 animate-[bounceIn_0.5s_ease-out]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 bg-neutral-800 hover:bg-neutral-700 p-2 rounded-full text-white transition-colors shadow-lg border border-neutral-600"
        >
          <X size={24} />
        </button>

        {/* Image Section */}
        {/* Changed: added aspect-square for mobile and shrink-0 to prevent flex compression */}
        <div className="w-full aspect-square md:aspect-auto md:h-full md:w-1/2 bg-black relative flex flex-col shrink-0 select-none overflow-hidden justify-center items-center">
          <div className="relative flex-1 w-full h-full overflow-hidden group rounded-[2rem] md:rounded-none">
            <img 
              src={images[activeImageIndex]} 
              alt={product.title} 
              className="w-full h-full object-contain bg-black"
            />
            
            {/* Conditional Treasure Badge */}
            {product.isTreasure && (
              <div className="absolute bottom-4 left-4 bg-black/60 px-4 py-2 rounded-full text-white font-bold shadow-sm flex items-center gap-2 z-10 backdrop-blur-md border border-white/10">
                <Landmark size={16} /> 鎮館之寶
              </div>
            )}
            
            {images.length > 1 && (
              <>
                <button 
                  onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-md z-20 border border-white/20"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 shadow-md z-20 border border-white/20"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="bg-neutral-900 p-4 flex gap-2 overflow-x-auto scrollbar-hide shrink-0 h-24 border-t border-neutral-800 w-full justify-center">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    idx === activeImageIndex ? 'border-white opacity-100' : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col overflow-y-auto custom-scrollbar bg-neutral-900 text-neutral-200">
          
          <div className="mb-6">
              <div className="flex gap-2 mb-3 flex-wrap">
                {product.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-neutral-800 text-neutral-400 rounded-full text-xs font-bold border border-neutral-700 cursor-default">
                     {tag}
                  </span>
                ))}
              </div>

              <h2 className="text-3xl md:text-4xl font-black text-white mb-2 leading-tight tracking-tight font-serif">
                {product.title}
              </h2>

              <div className="flex items-center gap-1">
                 <div className="flex">
                    {[1,2,3,4,5].map(s => <Star key={s} size={18} className="fill-white text-white opacity-80" />)}
                 </div>
                 <span className="text-neutral-500 text-sm ml-2 font-bold underline cursor-pointer hover:text-white transition-colors">
                   ({reviews.length} 則參觀留言)
                 </span>
              </div>
          </div>

          <div className="relative mb-8">
             <div className="bg-neutral-800 p-6 rounded-2xl rounded-tl-none border border-neutral-700 relative shadow-sm">
                <div className="absolute -top-3 left-0 bg-white text-black text-[10px] font-bold px-3 py-1 rounded-full rounded-bl-none tracking-wider">
                   CURATOR'S NOTE
                </div>
                <p className="text-neutral-300 leading-relaxed whitespace-pre-line text-lg mt-2 font-serif font-light">
                  {product.description}
                </p>
             </div>
             <div className="absolute top-0 -left-[2px] w-4 h-4 bg-neutral-800 border-l border-t border-neutral-700 transform -rotate-45 -translate-x-1/2 translate-y-4 -z-10"></div>
          </div>

          {(product.sociologyDescription || (product.sociologyTags && product.sociologyTags.length > 0)) && (
            <div className="mb-8 p-6 bg-black/30 rounded-3xl border border-neutral-800 relative">
               <div className="flex items-center gap-2 text-neutral-400 font-bold mb-3 border-b border-neutral-800 pb-2">
                 <BookOpen size={16} /> 
                 <span className="text-sm uppercase tracking-widest">Interpretation</span>
               </div>
               {product.sociologyDescription && (
                 <p className="text-neutral-400 leading-relaxed font-serif text-sm mb-4 italic">
                   "{product.sociologyDescription}"
                 </p>
               )}
               {product.sociologyTags && product.sociologyTags.length > 0 && (
                 <div className="flex flex-wrap gap-2">
                    {product.sociologyTags.map(tag => (
                      <button 
                        key={tag}
                        onClick={() => {
                          if (onTagClick) onTagClick(tag);
                        }}
                        className="flex items-center gap-1 px-2 py-1 bg-neutral-800 border border-neutral-700 hover:border-neutral-500 text-neutral-300 rounded-md text-xs font-bold transition-all group shadow-sm"
                      >
                        <Tag size={12} className="text-neutral-500 group-hover:text-neutral-300" /> #{tag}
                      </button>
                    ))}
                 </div>
               )}
            </div>
          )}
          
          <div className="mb-8 bg-neutral-800/50 p-6 rounded-3xl border border-neutral-700">
             <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
               <PenTool size={18} /> 撰寫觀展筆記
             </h3>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-neutral-400">評價:</span>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                            >
                                <Star 
                                    size={24} 
                                    className={`${star <= rating ? 'fill-white text-white' : 'text-neutral-700'}`} 
                                />
                            </button>
                        ))}
                    </div>
                </div>
                
                <input 
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="您的稱呼 (選填)"
                    className="w-full px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-900 text-white focus:outline-none focus:border-neutral-500"
                />

                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="請分享您對此展品的藝術見解..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-700 bg-neutral-900 text-white focus:outline-none focus:border-neutral-500 resize-none"
                    required
                />
                
                <Button 
                    type="submit" 
                    variant="primary"
                    disabled={rating === 0 || !comment.trim() || isSubmitting}
                    className="w-full"
                >
                    {isSubmitting ? (
                      <><Loader2 size={16} className="animate-spin" /> 記錄中...</>
                    ) : (
                      <><Send size={16} /> 提交評論</>
                    )}
                </Button>
             </form>
          </div>

          <div className="mb-8" id="review-section">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <MessageCircle size={18} /> 觀展民眾留言
              </h3>
              
              <div className="relative group">
                 <div className="flex items-center gap-1 text-xs font-bold text-neutral-400 bg-neutral-800 px-3 py-1.5 rounded-full cursor-pointer hover:bg-neutral-700 transition-colors">
                   <ArrowDownUp size={12} />
                   <select 
                      value={sortOption} 
                      onChange={(e) => setSortOption(e.target.value as SortOption)}
                      className="bg-transparent appearance-none outline-none cursor-pointer pr-4 text-neutral-300"
                   >
                      <option value="newest" className="bg-neutral-800">最新留言</option>
                      <option value="oldest" className="bg-neutral-800">最舊留言</option>
                      <option value="rating-high" className="bg-neutral-800">評價最高</option>
                      <option value="rating-low" className="bg-neutral-800">評價最低</option>
                   </select>
                 </div>
              </div>
            </div>

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="bg-neutral-800/50 rounded-xl p-4 text-center border border-dashed border-neutral-700">
                    <p className="text-neutral-500 text-sm">暫無留言，觀眾陷入了深思。</p>
                </div>
              ) : (
                sortedReviews.map((review) => (
                  <div key={review.id} className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl shadow-sm hover:border-neutral-600 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-lg border border-neutral-700">
                          {review.avatar}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-neutral-300">{review.author}</p>
                          <p className="text-[10px] text-neutral-600">{review.date}</p>
                        </div>
                      </div>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            size={10} 
                            className={`${s <= review.rating ? 'fill-white text-white' : 'text-neutral-800'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed mt-1 pl-10">
                      {review.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};