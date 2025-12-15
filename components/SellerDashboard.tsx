import React, { useState, useEffect, useRef } from 'react';
import { Product, Review } from '../types';
import { Button } from './Button';
import { generateKawaiiDescription, generateReviews } from '../services/geminiService';
import { Wand2, Image as ImageIcon, XCircle, Plus, Trash2, Upload, BookOpen, Tag, CheckCircle2, ArrowRight, Loader2, Landmark } from 'lucide-react';
import { compressImage } from '../services/imageService';

interface SellerDashboardProps {
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  editingProduct?: Product | null;
  onCancelEdit: () => void;
  onGoToShop: () => void;
  products?: Product[];
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({ 
  onAddProduct, 
  onUpdateProduct, 
  editingProduct, 
  onCancelEdit,
  onGoToShop,
  products = [],
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  const [socDescription, setSocDescription] = useState('');
  const [socTags, setSocTags] = useState<string[]>([]);
  const [tempSocTag, setTempSocTag] = useState('');

  const [images, setImages] = useState<string[]>([]);
  const [tempImageUrl, setTempImageUrl] = useState('');
  const [category, setCategory] = useState('未定義');
  
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['微型物件', '機械裝置', '空間陳設', '館藏經典', '未定義'];

  useEffect(() => {
    if (editingProduct) {
      setTitle(editingProduct.title);
      setDescription(editingProduct.description);
      setSocDescription(editingProduct.sociologyDescription || '');
      setSocTags(editingProduct.sociologyTags || []);
      setImages(editingProduct.images && editingProduct.images.length > 0 
        ? editingProduct.images 
        : [editingProduct.imageUrl]);
      const foundCategory = editingProduct.tags.find(t => categories.includes(t)) || '未定義';
      setCategory(foundCategory);
      setShowSuccess(false);
    } else {
      if (!showSuccess) {
          resetForm();
      }
    }
  }, [editingProduct]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSocDescription('');
    setSocTags([]);
    setImages([]);
    setTempImageUrl('');
    setCategory('未定義');
  };

  const handleMagicRewrite = async () => {
    if (!description && !title) return;
    setIsGeneratingDesc(true);
    const result = await generateKawaiiDescription(description || title, title);
    setDescription(result);
    setIsGeneratingDesc(false);
  };

  const handleAddImageUrl = async () => {
    if (tempImageUrl.trim()) {
      setIsProcessingImages(true);
      if (tempImageUrl.startsWith('data:image')) {
          const compressed = await compressImage(tempImageUrl);
          setImages([...images, compressed]);
      } else {
          setImages([...images, tempImageUrl.trim()]);
      }
      setTempImageUrl('');
      setIsProcessingImages(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleAddSocTag = () => {
    if (tempSocTag.trim() && socTags.length < 3) {
      setSocTags([...socTags, tempSocTag.trim()]);
      setTempSocTag('');
    }
  };

  const handleRemoveSocTag = (index: number) => {
    setSocTags(socTags.filter((_, i) => i !== index));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsProcessingImages(true);
      const files = Array.from(e.target.files);
      
      const processFile = (file: File): Promise<string> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = async () => {
            if (typeof reader.result === 'string') {
              const compressed = await compressImage(reader.result);
              resolve(compressed);
            } else {
              resolve('');
            }
          };
          reader.readAsDataURL(file);
        });
      };

      const newImages = await Promise.all(files.map(processFile));
      setImages(prev => [...prev, ...newImages.filter(img => img !== '')]);
      
      setIsProcessingImages(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    setIsSubmitting(true);

    const finalImages = images.length > 0 
      ? images 
      : [`https://picsum.photos/400?random=${Date.now()}`];

    let generatedReviews: Review[] = editingProduct?.reviews || [];
    if (!editingProduct || !editingProduct.reviews || editingProduct.reviews.length === 0) {
       generatedReviews = await generateReviews(title, description || "A useless item");
    }

    const productData: Product = {
      id: editingProduct ? editingProduct.id : Date.now().toString(),
      title,
      price: 0,
      description: description || "這件展品完全沒用，但具有高度的藝術價值。✨",
      imageUrl: finalImages[0], 
      images: finalImages,
      tags: [category, '無用設計', 'MuseumCollection'],
      sociologyDescription: socDescription,
      sociologyTags: socTags,
      reviews: generatedReviews
    };

    if (editingProduct) {
      onUpdateProduct(productData);
      setShowSuccess(true);
    } else {
      onAddProduct(productData);
      setShowSuccess(true);
      resetForm(); 
    }
    
    setIsSubmitting(false);
  };

  if (showSuccess) {
      return (
          <div className="max-w-3xl mx-auto mb-10">
              <div className="bg-neutral-900 rounded-[3rem] p-12 md:p-20 shadow-xl border border-neutral-700 flex flex-col items-center text-center animate-[fadeIn_0.5s_ease-out]">
                  <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center text-white mb-6 shadow-lg shadow-black/50 border border-white/20">
                      <CheckCircle2 size={48} className="stroke-[3]" />
                  </div>
                  <h2 className="text-3xl font-black text-white mb-4 font-serif">
                      策展成功！✨
                  </h2>
                  <p className="text-xl text-neutral-400 mb-12 font-medium">
                      您的展品已成功佈展，歡迎去展覽大廳看看
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
                      <Button 
                        onClick={() => { setShowSuccess(false); onGoToShop(); }}
                        className="flex-1 py-4 text-lg"
                        variant="secondary"
                      >
                         <Landmark size={20} /> 前往展廳
                      </Button>
                      <Button 
                        onClick={() => setShowSuccess(false)}
                        className="flex-1 py-4 text-lg"
                        variant="primary"
                      >
                         繼續策展 <ArrowRight size={20} />
                      </Button>
                  </div>
              </div>
          </div>
      )
  }

  return (
    <div className="max-w-3xl mx-auto mb-10 space-y-8">
      <div className={`bg-neutral-900 rounded-[3rem] p-8 md:p-12 shadow-xl border ${editingProduct ? 'border-neutral-500' : 'border-neutral-800'} relative overflow-hidden transition-colors duration-300`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full -mr-8 -mt-8 opacity-50 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-tr-full -ml-8 -mb-8 opacity-50 pointer-events-none" />

        <div className="text-center mb-10 relative">
          {editingProduct && (
            <button 
              onClick={onCancelEdit}
              className="absolute right-0 top-0 text-neutral-400 hover:text-red-400 flex items-center gap-1 text-sm font-bold"
            >
              <XCircle size={16} /> 取消編輯
            </button>
          )}
          <h2 className="text-3xl font-black text-white mb-2 font-serif">
            {editingProduct ? '修復展品 📝' : '館長工作室 🏛️'}
          </h2>
          <p className="text-neutral-500">
            {editingProduct ? '更新這件展品的學術資料...' : '登錄新的無用設計，並賦予它深刻的博物館價值！'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          
          <section className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-neutral-400 ml-2">展品名稱</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="例如：孤獨的空氣罐頭"
                    className="w-full px-6 py-4 rounded-2xl bg-black border border-neutral-800 focus:border-white focus:outline-none transition-all font-medium text-white placeholder-neutral-700"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-neutral-400 ml-2">展區分類</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-full font-bold text-sm transition-all ${
                          category === cat 
                            ? 'bg-white text-black shadow-md transform scale-105' 
                            : 'bg-neutral-800 text-neutral-500 hover:bg-neutral-700 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-neutral-400 ml-2">展品影像資料</label>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                  multiple
                  accept="image/*"
                />

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessingImages}
                    className="bg-neutral-800 text-neutral-300 hover:bg-neutral-700 px-6 py-4 rounded-2xl transition-colors font-bold flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 border border-neutral-700"
                  >
                    {isProcessingImages ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                    {isProcessingImages ? '壓縮中...' : '上傳影像'}
                  </button>

                  <div className="relative flex-1">
                    <input
                      type="url"
                      value={tempImageUrl}
                      onChange={(e) => setTempImageUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImageUrl())}
                      placeholder="或輸入影像連結..."
                      disabled={isProcessingImages}
                      className="w-full px-6 py-4 rounded-2xl bg-black border border-neutral-800 focus:border-white focus:outline-none transition-all font-medium text-sm pr-12 text-white placeholder-neutral-700"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600">
                        <ImageIcon size={20} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    disabled={isProcessingImages}
                    className="bg-neutral-800 text-white hover:bg-neutral-700 p-4 rounded-2xl transition-colors shrink-0 border border-neutral-700"
                    title="新增影像"
                  >
                    <Plus size={24} />
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-3 p-3 bg-black/50 rounded-2xl border border-neutral-800 animate-[fadeIn_0.3s_ease-out]">
                    {images.map((img, idx) => (
                      <div key={idx} className="group relative aspect-square bg-neutral-800 rounded-xl overflow-hidden shadow-sm border border-neutral-700">
                        <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 bg-red-900 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md border border-red-700"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-2">
                  <label className="block text-sm font-bold text-neutral-400">展品介紹 (策展論述)</label>
                  <button
                    type="button"
                    onClick={handleMagicRewrite}
                    disabled={isGeneratingDesc || (!description && !title)}
                    className="text-xs flex items-center gap-1 text-white bg-neutral-800 border border-neutral-600 px-3 py-1 rounded-full font-bold hover:bg-neutral-700 transition-colors disabled:opacity-50"
                  >
                    <Wand2 size={12} /> AI 策展人撰寫 ✨
                  </button>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="請描述這件展品的藝術性與無用之美..."
                  rows={3}
                  className="w-full px-6 py-4 rounded-3xl bg-black border border-neutral-800 focus:border-white focus:outline-none transition-all font-medium resize-none text-white placeholder-neutral-700"
                />
              </div>
          </section>

          <section className="bg-black/30 p-6 rounded-3xl border border-neutral-800 relative">
             <div className="absolute -top-3 left-6 bg-white text-black px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 tracking-wider uppercase">
                <BookOpen size={14} /> Curatorial Interpretation
             </div>
             
             <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-neutral-400 ml-2">社會學/哲學解析</label>
                  <textarea
                    value={socDescription}
                    onChange={(e) => setSocDescription(e.target.value)}
                    placeholder="請輸入關於此展品的深度分析。例如：探討符號的空洞、現代性的流動、或是對功能主義的批判..."
                    rows={4}
                    className="w-full px-6 py-4 rounded-2xl bg-neutral-900 border border-neutral-800 focus:border-white focus:outline-none transition-all font-medium text-white placeholder-neutral-700 resize-none shadow-inner"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-neutral-400 ml-2">概念標籤 (最多 3 個)</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={tempSocTag}
                        onChange={(e) => setTempSocTag(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSocTag())}
                        placeholder="例如：虛無主義、後現代、消費符號..."
                        disabled={socTags.length >= 3}
                        className="w-full px-6 py-3 rounded-2xl bg-neutral-900 border border-neutral-800 focus:border-white focus:outline-none transition-all font-medium text-sm pr-12 disabled:bg-neutral-800 disabled:opacity-50 text-white placeholder-neutral-700"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600">
                          <Tag size={18} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSocTag}
                      disabled={!tempSocTag.trim() || socTags.length >= 3}
                      className="bg-white text-black hover:bg-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-500 p-3 rounded-2xl transition-colors shrink-0 font-bold px-5"
                    >
                      <Plus size={20} />
                    </button>
                  </div>

                  {socTags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {socTags.map((tag, idx) => (
                        <div key={idx} className="flex items-center gap-1 bg-neutral-800 border border-neutral-700 text-neutral-300 px-3 py-1 rounded-lg text-sm font-bold">
                          #{tag}
                          <button 
                             type="button"
                             onClick={() => handleRemoveSocTag(idx)}
                             className="hover:text-red-400 ml-1"
                          >
                             <XCircle size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
             </div>
          </section>

          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full py-4 text-lg" 
              variant={editingProduct ? 'secondary' : 'primary'}
              isLoading={isSubmitting}
              disabled={isSubmitting || isProcessingImages}
            >
              {editingProduct ? '確認修復 📝' : '確認佈展 🏛️'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};