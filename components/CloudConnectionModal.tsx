import React, { useState } from 'react';
import { Button } from './Button';
import { Cloud, Wifi, Sparkles, Copy, CheckCircle2, X, Globe, Link as LinkIcon, LogOut, ArrowRight, Hash, WifiOff, RefreshCcw, UploadCloud } from 'lucide-react';

interface CloudConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  cloudId: string | null; // This is now the Short Code (4 digits) or 'OFF'
  onConnect: (id: string) => void;
  onCreate?: () => void; // Used for "Retry Online"
  isProcessing: boolean;
}

export const CloudConnectionModal: React.FC<CloudConnectionModalProps> = ({
  isOpen,
  onClose,
  cloudId,
  onConnect,
  onCreate,
  isProcessing
}) => {
  const [inputId, setInputId] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;
  
  const isOffline = cloudId === 'OFF' || !cloudId;

  const handleCopy = () => {
    // Copy the full URL
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConnect = () => {
      // Basic 4-digit validation
      const cleanId = inputId.trim();
      if(cleanId && cleanId.length === 4 && !isNaN(Number(cleanId))) {
          onConnect(cleanId);
      } else {
          alert("請輸入正確的 4 位數字代碼");
      }
  }
  
  const handleGoOnline = () => {
      if (onCreate) {
          onCreate(); // Trigger auto-create / sync attempt
      } else {
          // Fallback reload
          localStorage.removeItem('museum_cloud_id');
          localStorage.removeItem('museum_short_code');
          window.location.reload();
      }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl border-4 border-white animate-[bounceIn_0.4s_ease-out]">
        
        {/* Header */}
        <div className={`p-8 text-center relative overflow-hidden text-white ${isOffline ? 'bg-gray-600' : 'bg-indigo-600'}`}>
           <button 
             onClick={onClose}
             className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-20"
           >
             <X size={20} />
           </button>
           
           <div className="relative z-10 flex flex-col items-center">
             <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg text-white border border-white/20 ${isOffline ? 'bg-gray-500 shadow-gray-400' : 'bg-indigo-500 shadow-indigo-400'}`}>
                {isOffline ? <WifiOff size={32} /> : <Globe size={32} />}
             </div>
             <h2 className="text-2xl font-black mb-1 font-serif tracking-wide">
               {isOffline ? '離線模式' : '時空傳送門'}
             </h2>
             <p className="opacity-80 font-medium text-sm">
               {isOffline ? '目前無法連線至宇宙網路，無法分享。' : '輸入 4 位數代碼，連結到朋友的博物館宇宙'}
             </p>
           </div>

           <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl -ml-10 -mt-10"></div>
           <div className="absolute bottom-0 right-0 w-40 h-40 bg-purple-500 opacity-20 rounded-full blur-2xl -mr-10 -mb-10"></div>
        </div>

        {/* Content */}
        <div className="p-6 bg-gray-50 space-y-6">
           
           {/* Section 1: My Coordinates */}
           <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden text-center">
               <div className={`absolute top-0 right-0 text-[10px] font-bold px-3 py-1 rounded-bl-xl ${isOffline ? 'bg-gray-200 text-gray-600' : 'bg-indigo-100 text-indigo-600'}`}>
                   MY CODE
               </div>
               
               <h3 className="font-bold text-gray-500 mb-1 text-xs uppercase tracking-wider">
                  目前宇宙代碼
               </h3>
               
               <div className="flex flex-col items-center justify-center my-4">
                   <div className={`text-5xl font-black tracking-widest font-mono ${isOffline ? 'text-gray-300' : 'text-gray-800'}`}>
                       {isOffline ? 'OFF' : cloudId}
                   </div>
                   {isOffline && <p className="text-xs text-red-400 mt-2 font-bold">資料僅暫存於本機</p>}
               </div>
                  
               <Button 
                   onClick={isOffline ? handleGoOnline : handleCopy}
                   isLoading={isProcessing && isOffline}
                   className={`w-full py-2 shadow-none text-sm ${isOffline ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600' : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-100'}`}
               >
                   {isOffline ? (
                       <><UploadCloud size={16} /> 嘗試連線並上傳資料</>
                   ) : (
                       <>{copied ? <CheckCircle2 size={16} /> : <LinkIcon size={16} />} {copied ? '連結已複製！' : '複製完整連結分享'}</>
                   )}
               </Button>
           </div>

           {/* Section 2: Warp */}
           <div className="border-t border-gray-200 pt-4">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Sparkles size={16} className="text-yellow-500" /> 前往其他宇宙
                </h3>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <input 
                        type="text" 
                        value={inputId}
                        onChange={(e) => setInputId(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="輸入 4 位數代碼..."
                        className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white focus:border-indigo-400 focus:outline-none transition-colors font-mono text-lg font-bold tracking-widest text-center disabled:opacity-50 disabled:bg-gray-100"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <Hash size={18} />
                        </div>
                    </div>
                    <button 
                    onClick={handleConnect}
                    disabled={inputId.length !== 4 || isProcessing}
                    className="bg-gray-800 hover:bg-gray-900 text-white px-5 rounded-2xl font-bold disabled:opacity-50 transition-colors flex items-center gap-1 shrink-0"
                    >
                    傳送 <ArrowRight size={16} />
                    </button>
                </div>
           </div>

           {/* Reset */}
           <div className="text-center pt-2">
             <button 
               onClick={() => {
                  const confirmed = window.confirm("確定要重置嗎？這將會清除本機 ID 設定。");
                  if (confirmed) {
                    localStorage.removeItem('museum_cloud_id');
                    localStorage.removeItem('museum_short_code');
                    window.location.reload();
                  }
               }}
               className="text-gray-400 text-xs font-bold hover:text-red-400 underline transition-colors"
             >
               重置設定 (Reset)
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};