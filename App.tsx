
import React, { useState, useEffect } from 'react';
import { Heart, ArrowRight, ArrowLeft, Sparkles, Copy, Share2, Music, Check, RotateCcw, MessageCircle, Moon, Sun, ThumbsUp, Globe } from 'lucide-react';
import { FLOWERS, MUSIC_TRACKS, CardData, Flower, AppStep, GalleryItem } from './types';
import { generatePoem } from './services/geminiService';
import { RecipientCard } from './components/RecipientCard';
import { ProModal } from './components/ProModal';
import { BackgroundPattern } from './components/BackgroundPattern';
import { TRANSLATIONS } from './locales';

type LangCode = 'en' | 'tr';

// Mock Data for Community Gallery (Static for now, but could be localized)
const COMMUNITY_CARDS: GalleryItem[] = [
  { 
    id: 101, likes: 842, recipientName: "Sarah", occasion: "Valentine's Day", 
    poem: "Roses are red, violets are blue...", 
    bouquet: [FLOWERS[0], FLOWERS[3], FLOWERS[4]], music: MUSIC_TRACKS[0] 
  },
  { 
    id: 102, likes: 621, recipientName: "Michael", occasion: "Anniversary", 
    poem: "Three years of joy, a lifetime to go...", 
    bouquet: [FLOWERS[2], FLOWERS[5]], music: MUSIC_TRACKS[2] 
  },
];

export default function App() {
  // State
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [usageCount, setUsageCount] = useState(0);
  const [showProModal, setShowProModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [lang, setLang] = useState<LangCode>('en');
  
  // Shortcuts
  const t = TRANSLATIONS[lang];
  const occasionKeys = Object.keys(TRANSLATIONS['en'].occasions) as Array<keyof typeof TRANSLATIONS['en']['occasions']>;
  const flowerKeys = Object.keys(TRANSLATIONS['en'].flowers) as Array<keyof typeof TRANSLATIONS['en']['flowers']>;

  // Gallery State
  const [gallery, setGallery] = useState<GalleryItem[]>(COMMUNITY_CARDS);

  const [formData, setFormData] = useState<CardData>({
    recipientName: "",
    occasion: t.occasions.valentine,
    bouquet: [],
    poem: "",
    music: null,
  });

  // Effect to update default occasion when language changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      occasion: t.occasions.valentine
    }));
  }, [lang]);

  // Theme & Storage Effect
  useEffect(() => {
    // Usage Count
    const storedCount = localStorage.getItem('loveCardUsage');
    if (storedCount) setUsageCount(parseInt(storedCount, 10));

    // Dark Mode Preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  // Toggle Dark Mode Class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handlers
  const handleStart = () => {
    if (usageCount >= 1) {
      setShowProModal(true);
    } else {
      setStep(AppStep.DETAILS);
      window.scrollTo(0,0);
    }
  };

  const handleUpdate = (field: keyof CardData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleFlower = (flower: Flower) => {
    const exists = formData.bouquet.find(f => f.id === flower.id);
    if (exists) {
      handleUpdate('bouquet', formData.bouquet.filter(f => f.id !== flower.id));
    } else {
      if (formData.bouquet.length < 9) {
        handleUpdate('bouquet', [...formData.bouquet, flower]);
      }
    }
  };

  const handleGenerateAI = async () => {
    if (!formData.recipientName) return;
    setIsGenerating(true);
    
    // Get localized flower names
    const flowerNames = formData.bouquet.map(f => {
      // Find the key for this flower ID in the FLOWERS constant, assuming index matches
      const key = flowerKeys[f.id - 1]; // This is a rough mapping, relying on ID 1..9 matching keys order.
      return key ? t.flowers[key] : f.name;
    });

    try {
      const poem = await generatePoem(formData.recipientName, formData.occasion, flowerNames, lang);
      handleUpdate('poem', poem);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinish = () => {
    const newCount = usageCount + 1;
    setUsageCount(newCount);
    localStorage.setItem('loveCardUsage', newCount.toString());
    setStep(AppStep.PREVIEW);
    window.scrollTo(0,0);
  };

  const handleWhatsappShare = () => {
    const text = lang === 'tr' 
      ? `Sana özel bir kart hazırladım! ❤️ Bak: https://lovecard.ai/view?id=${encodeURIComponent(formData.recipientName)}`
      : `I created a special card for you! ❤️ Check it out: https://lovecard.ai/view?id=${encodeURIComponent(formData.recipientName)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'tr' : 'en');
  };

  // Render Steps
  const renderContent = () => {
    switch (step) {
      case AppStep.LANDING:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center animate-in fade-in duration-700 pb-20 relative z-10">
            <div className="relative mb-6 mt-8 sm:mt-12">
              <div className="absolute inset-0 bg-rose-400 blur-3xl opacity-20 animate-pulse"></div>
              <div className="bg-white dark:bg-slate-800 p-5 sm:p-6 rounded-3xl shadow-xl rotate-3 transform transition hover:rotate-6 duration-300 border border-rose-50 dark:border-rose-900/30">
                <Heart className="w-12 h-12 sm:w-16 sm:h-16 text-rose-500 fill-rose-500" />
              </div>
            </div>
            
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold text-gray-800 dark:text-white mb-4 font-serif tracking-tight leading-tight">
              LoveCard<span className="text-rose-500">.ai</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-lg font-light leading-relaxed px-2 backdrop-blur-sm sm:backdrop-blur-0">
              {lang === 'tr' 
               ? "Yapay zeka ile en romantik sözleri bulun, sanal buketinizi hazırlayın ve unutulmaz bir dijital kart gönderin."
               : "Use AI to find the most romantic words, craft your virtual bouquet, and send an unforgettable digital card."}
            </p>
            
            <button 
              onClick={handleStart}
              className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-rose-500 font-sans rounded-full hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-500/30 hover:-translate-y-1 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 w-full sm:w-auto text-lg"
            >
              <span className="mr-2">{t.createFreeCard}</span>
              <Sparkles className="w-5 h-5 group-hover:animate-spin" />
            </button>
            <p className="mt-4 text-xs text-gray-400 dark:text-gray-500 font-medium">{t.freeTrial}</p>

            {/* Community Gallery Section */}
            <div className="mt-16 w-full max-w-4xl">
              <div className="flex items-center justify-between mb-6 px-2">
                 <h3 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white font-serif flex items-center gap-2">
                   <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                   {t.communityFavorites}
                 </h3>
                 <span className="text-[10px] sm:text-xs font-semibold text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-3 py-1 rounded-full">{t.topRated}</span>
              </div>
              
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-6 -mx-6 px-6 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible sm:pb-0 sm:mx-0 sm:px-0 no-scrollbar">
                {gallery.sort((a,b) => b.likes - a.likes).map((item) => (
                  <div key={item.id} className="snap-center shrink-0 w-[85vw] sm:w-auto bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm hover:shadow-md transition border border-gray-100 dark:border-slate-700 flex flex-col h-full active:scale-[0.98] duration-200">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold tracking-wider text-rose-400 uppercase bg-rose-50 dark:bg-slate-700 px-2 py-0.5 rounded-full">{item.occasion}</span>
                      <div className="flex items-center gap-1 text-gray-400 text-xs">
                        <ThumbsUp className="w-3 h-3" /> {item.likes}
                      </div>
                    </div>
                    <p className="text-gray-800 dark:text-gray-200 font-semibold mb-1 text-left">To: {item.recipientName}</p>
                    <p className="text-gray-500 dark:text-gray-400 text-xs italic line-clamp-2 mb-3 text-left">"{item.poem}"</p>
                    <div className="mt-auto flex gap-1 pt-2 border-t border-gray-50 dark:border-slate-700/50">
                       {item.bouquet.slice(0,3).map((f, i) => (
                         <span key={i} className="text-sm">{f.icon}</span>
                       ))}
                       {item.bouquet.length > 3 && <span className="text-xs text-gray-400 flex items-center">+{item.bouquet.length - 3}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="h-10"></div>
          </div>
        );

      case AppStep.DETAILS:
        return (
          <div className="animate-in slide-in-from-right duration-500 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.letsStart}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8">{t.whoIsFor}</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 ml-1">{t.nameLabel}</label>
                <input 
                  type="text" 
                  value={formData.recipientName}
                  onChange={(e) => handleUpdate('recipientName', e.target.value)}
                  className="w-full p-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-gray-900 dark:text-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 dark:focus:ring-rose-900/30 outline-none transition text-base shadow-sm placeholder:text-gray-400 appearance-none backdrop-blur-sm"
                  placeholder={t.namePlaceholder}
                  style={{ fontSize: '16px' }}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 ml-1">{t.occasionLabel}</label>
                <div className="grid grid-cols-2 gap-3">
                  {occasionKeys.map((key) => {
                    const occText = t.occasions[key];
                    return (
                    <button
                      key={key}
                      onClick={() => handleUpdate('occasion', occText)}
                      className={`p-3 sm:p-4 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95 touch-manipulation ${
                        formData.occasion === occText 
                        ? 'bg-rose-500 text-white shadow-md transform scale-[1.02]' 
                        : 'bg-white/90 dark:bg-slate-800/90 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:border-rose-200 hover:bg-rose-50 dark:hover:bg-slate-700 backdrop-blur-sm'
                      }`}
                    >
                      {occText}
                    </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      case AppStep.BOUQUET:
        return (
          <div className="animate-in slide-in-from-right duration-500 flex flex-col h-full relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.designBouquet}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4 sm:mb-6">{t.bouquetInstruction}</p>

            {/* Bouquet Preview */}
            <div className="bg-gradient-to-br from-rose-50/90 to-white/90 dark:from-slate-800/90 dark:to-slate-900/90 backdrop-blur-md rounded-[2rem] h-48 sm:h-56 mb-6 sm:mb-8 border-2 border-dashed border-rose-200 dark:border-slate-600 flex flex-wrap items-center justify-center p-4 content-center gap-2 overflow-hidden relative shadow-inner shrink-0 transition-all">
               {formData.bouquet.length === 0 && (
                 <div className="text-center text-rose-300 dark:text-slate-600 opacity-50">
                    <Heart className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2" />
                    <span className="text-sm">{t.emptyBasket}</span>
                 </div>
               )}
               {formData.bouquet.map((flower, idx) => (
                 <button 
                  key={`${flower.id}-${idx}`} 
                  onClick={() => toggleFlower(flower)}
                  className="text-3xl sm:text-4xl hover:scale-110 active:scale-95 transition-transform cursor-pointer relative animate-in zoom-in duration-300"
                 >
                   {flower.icon}
                 </button>
               ))}
            </div>

            {/* Flower Selection Grid */}
            <div className="grid grid-cols-3 gap-3 pb-4 overflow-y-auto no-scrollbar">
              {FLOWERS.map((flower, index) => {
                const isSelected = formData.bouquet.find(f => f.id === flower.id);
                const flowerKey = flowerKeys[index];
                const displayName = flowerKey ? t.flowers[flowerKey] : flower.name;
                
                return (
                  <button
                    key={flower.id}
                    onClick={() => toggleFlower(flower)}
                    className={`p-3 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-1 active:scale-95 touch-manipulation ${
                      isSelected 
                      ? 'bg-rose-50/90 dark:bg-rose-900/40 border-rose-400 ring-1 ring-rose-400' 
                      : 'bg-white/80 dark:bg-slate-800/80 border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md'
                    } backdrop-blur-sm`}
                  >
                    <span className="text-2xl sm:text-3xl filter drop-shadow-sm">{flower.icon}</span>
                    <span className="text-[10px] sm:text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide text-center leading-tight">{displayName}</span>
                  </button>
                )
              })}
            </div>
          </div>
        );

      case AppStep.AI_STUDIO:
        return (
          <div className="animate-in slide-in-from-right duration-500 relative z-10">
             <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.aiStudio}</h2>
             <p className="text-gray-500 dark:text-gray-400 mb-6">{t.aiInstruction}</p>
             
             {/* Poem Section */}
             <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-rose-100 dark:border-slate-700 mb-8 relative overflow-hidden group">
               {isGenerating ? (
                 <div className="flex flex-col items-center justify-center py-8 space-y-4">
                   <div className="relative">
                      <div className="absolute inset-0 bg-rose-400 blur-xl opacity-30 animate-pulse"></div>
                      <Sparkles className="w-8 h-8 text-rose-500 animate-spin" />
                   </div>
                   <p className="text-rose-500 font-medium animate-pulse text-sm">{t.aiGenerating}</p>
                 </div>
               ) : formData.poem ? (
                 <div className="animate-in fade-in duration-500">
                   <div className="flex justify-between items-start mb-2">
                     <h3 className="text-[10px] font-bold text-rose-400 uppercase tracking-widest">{t.aiPoemTitle}</h3>
                     <button onClick={handleGenerateAI} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition active:rotate-180" title="Rewrite">
                        <RotateCcw className="w-4 h-4 text-gray-400" />
                     </button>
                   </div>
                   <p className="text-gray-700 dark:text-gray-300 italic font-serif whitespace-pre-line leading-relaxed text-base sm:text-lg border-l-2 border-rose-200 dark:border-rose-800 pl-4">
                     {formData.poem}
                   </p>
                 </div>
               ) : (
                 <div className="text-center py-6">
                    <p className="text-gray-400 dark:text-gray-500 mb-4 text-sm">{t.noPoemYet}</p>
                    <button 
                      onClick={handleGenerateAI}
                      className="bg-gray-900 dark:bg-white dark:text-slate-900 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition flex items-center gap-2 mx-auto shadow-lg hover:shadow-xl active:scale-95"
                    >
                      <Sparkles className="w-4 h-4 text-yellow-300 dark:text-yellow-600" />
                      {t.writeMagicPoem}
                    </button>
                 </div>
               )}
             </div>

             {/* Music Selection */}
             <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">{t.backgroundMusic}</h3>
             <div className="space-y-3 pb-4">
               {MUSIC_TRACKS.map(track => (
                 <button
                   key={track.id}
                   onClick={() => handleUpdate('music', track)}
                   className={`w-full p-3 sm:p-4 rounded-2xl flex items-center gap-4 transition-all duration-200 border active:scale-[0.98] backdrop-blur-sm ${
                     formData.music?.id === track.id 
                     ? 'bg-white/90 dark:bg-slate-800/90 border-rose-400 ring-2 ring-rose-100 dark:ring-rose-900 shadow-md' 
                     : 'bg-white/80 dark:bg-slate-800/80 border-transparent hover:bg-gray-50 dark:hover:bg-slate-700'
                   }`}
                 >
                   <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-xl sm:text-2xl ${track.color}`}>
                     {track.icon}
                   </div>
                   <div className="flex-1 text-left">
                     <div className="font-bold text-gray-800 dark:text-gray-200 text-sm sm:text-base">{track.name}</div>
                   </div>
                   {formData.music?.id === track.id && (
                      <div className="bg-rose-500 p-1 rounded-full">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                   )}
                 </button>
               ))}
             </div>
          </div>
        );

      case AppStep.PREVIEW:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen py-8 px-4 animate-in zoom-in duration-500 pb-24 relative z-10">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{t.looksAmazing}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm text-center">{t.readyToShare}</p>
            
            <div className="transform scale-95 sm:scale-100 origin-top mb-[-10px] w-full flex justify-center">
              <RecipientCard data={formData} previewMode={true} />
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-rose-50 dark:border-slate-700 flex flex-col items-center gap-4 w-full max-w-sm relative z-20">
              <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-inner">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=LoveCard-Demo-${encodeURIComponent(formData.recipientName)}`} 
                  alt="QR Code" 
                  className="rounded-lg opacity-90 mix-blend-multiply w-32 h-32"
                />
              </div>
              
              <div className="flex gap-3 w-full">
                <button 
                  onClick={handleWhatsappShare}
                  className="flex-1 bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-green-100 active:scale-95"
                >
                  <MessageCircle className="w-5 h-5" /> {t.shareWhatsapp}
                </button>
                <button 
                  onClick={() => setStep(AppStep.RECIPIENT_VIEW)}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-rose-200 active:scale-95"
                >
                  <Share2 className="w-5 h-5" /> {t.openCard}
                </button>
              </div>
              
              <button 
                onClick={() => alert("Demo: Link copied!")}
                className="w-full text-gray-500 dark:text-gray-400 py-3 rounded-xl text-sm font-medium hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center justify-center gap-2 transition active:bg-gray-200"
              >
                <Copy className="w-4 h-4" /> {t.copyLink}
              </button>
              
              <button onClick={() => setStep(AppStep.LANDING)} className="text-gray-400 text-xs mt-2 hover:text-rose-500 transition py-2">{t.backToHome}</button>
            </div>
          </div>
        );
      
      case AppStep.RECIPIENT_VIEW:
        return (
           <div className="min-h-screen bg-rose-50 dark:bg-slate-950 flex items-center justify-center p-0 sm:p-4 relative z-20">
             <RecipientCard data={formData} />
             {/* Floating Close Button */}
             <button 
                onClick={() => setStep(AppStep.PREVIEW)}
                className="fixed top-4 right-4 sm:top-6 sm:right-6 bg-black/10 dark:bg-white/10 backdrop-blur-md p-3 rounded-full text-white hover:bg-black/20 transition z-50 active:scale-90"
             >
                <ArrowLeft className="w-6 h-6" />
             </button>
           </div>
        );

      default:
        return null;
    }
  };

  // Main Layout
  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 relative overflow-hidden ${step === AppStep.RECIPIENT_VIEW ? 'bg-rose-50 dark:bg-slate-950' : 'bg-gradient-to-br from-rose-50 via-white to-pink-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950'}`}>
      
      {/* Background Effect (Only on Wizard/Landing, not Recipient View for clarity) */}
      {step !== AppStep.RECIPIENT_VIEW && <BackgroundPattern />}

      {showProModal && <ProModal onClose={() => setShowProModal(false)} />}

      {/* Header Tools (Dark Mode + Language) */}
      {step === AppStep.LANDING && (
        <div className="fixed top-4 right-4 z-50 flex gap-2">
          <button 
            onClick={toggleLang}
            className="px-4 py-3 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-full shadow-lg border border-white/50 dark:border-slate-700 text-gray-700 dark:text-white font-bold text-sm hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            {lang.toUpperCase()}
          </button>
          
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-full shadow-lg border border-white/50 dark:border-slate-700 text-gray-700 dark:text-yellow-400 hover:scale-110 active:scale-90 transition-transform"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      )}

      {/* Navigation (Wizard Only) */}
      {step > 0 && step < 4 && (
        <div className="fixed top-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg z-40 px-4 sm:px-6 py-4 flex items-center justify-between border-b border-rose-100 dark:border-slate-800 shadow-sm safe-top">
           <button 
             onClick={() => setStep(step - 1)} 
             className="p-2 bg-gray-100/50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition active:scale-90"
           >
             <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
           </button>
           
           <div className="flex gap-2">
             {[1, 2, 3].map(s => (
                <div 
                  key={s} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${s === step ? 'w-6 sm:w-8 bg-rose-500' : 'w-1.5 sm:w-2 bg-rose-200 dark:bg-slate-700'}`}
                />
             ))}
           </div>
           
           <div className="w-9" /> {/* Spacer */}
        </div>
      )}

      {/* Main Content Area */}
      <main className={`w-full max-w-md mx-auto relative z-10 ${step > 0 && step < 4 ? 'pt-24 pb-32 px-6' : ''}`}>
        {renderContent()}
      </main>

      {/* Bottom Action Bar (Wizard Only) */}
      {step > 0 && step < 4 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-slate-900 dark:via-slate-900/95 dark:to-transparent z-40 safe-bottom">
           <div className="max-w-md mx-auto">
             <button 
               onClick={step === 3 ? handleFinish : () => setStep(step + 1)}
               disabled={(step === 1 && !formData.recipientName) || (step === 3 && !formData.poem) || isGenerating}
               className={`w-full py-4 rounded-2xl font-bold text-white shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 text-lg ${
                 (step === 1 && !formData.recipientName) || (step === 3 && !formData.poem) || isGenerating
                 ? 'bg-gray-300 dark:bg-slate-700 cursor-not-allowed shadow-none' 
                 : 'bg-rose-500 hover:bg-rose-600 shadow-rose-200 dark:shadow-none'
               }`}
             >
               {step === 3 ? t.finishCard : t.continue}
               {step !== 3 && <ArrowRight className="w-5 h-5" />}
             </button>
           </div>
        </div>
      )}
    </div>
  );
}
