
import React, { useState, useEffect, useRef } from 'react';
import { Heart, ArrowRight, ArrowLeft, Sparkles, Copy, Share2, Music, Check, RotateCcw, MessageCircle, Moon, Sun, ThumbsUp, Globe, Smartphone, X } from 'lucide-react';
import { FLOWERS, MUSIC_TRACKS, CardData, Flower, AppStep, GalleryItem } from './types';
import { generatePoem } from './services/geminiService';
import { RecipientCard } from './components/RecipientCard';
import { ProModal } from './components/ProModal';
import { BackgroundPattern } from './components/BackgroundPattern';
import { TRANSLATIONS } from './locales';

type LangCode = 'en' | 'tr';

// Mock Data for Community Gallery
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
  const scrollRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<CardData>({
    recipientName: "",
    occasion: t.occasions.valentine,
    bouquet: [],
    poem: "",
    music: null,
  });

  // Effects
  useEffect(() => {
    setFormData(prev => ({ ...prev, occasion: t.occasions.valentine }));
  }, [lang]);

  useEffect(() => {
    const storedCount = localStorage.getItem('loveCardUsage');
    if (storedCount) setUsageCount(parseInt(storedCount, 10));

    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    // Reset scroll when step changes inside the frame
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [step]);

  // Handlers
  const handleStart = () => {
    if (usageCount >= 1) {
      setShowProModal(true);
    } else {
      setStep(AppStep.DETAILS);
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
    
    const flowerNames = formData.bouquet.map(f => {
      const key = flowerKeys[f.id - 1];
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
  };

  const handleWhatsappShare = () => {
    const text = lang === 'tr' 
      ? `Sana özel bir kart hazırladım! ❤️ Bak: https://lovecard.ai/view?id=${encodeURIComponent(formData.recipientName)}`
      : `I created a special card for you! ❤️ Check it out: https://lovecard.ai/view?id=${encodeURIComponent(formData.recipientName)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const toggleLang = () => setLang(prev => prev === 'en' ? 'tr' : 'en');

  // --- RENDERERS ---

  const renderHeader = () => (
    <div className="absolute top-0 left-0 right-0 z-20 px-6 py-4 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-rose-100 dark:border-slate-800 transition-colors duration-300">
      <button 
        onClick={() => setStep(step === AppStep.LANDING ? AppStep.LANDING : step - 1)} 
        disabled={step === AppStep.LANDING}
        className={`p-2 rounded-full transition ${step === AppStep.LANDING ? 'opacity-0 pointer-events-none' : 'hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-300'}`}
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      {step === AppStep.LANDING ? (
        <span className="font-serif font-bold text-lg text-rose-500 flex items-center gap-1">
           LoveCard.ai
        </span>
      ) : (
        <div className="flex gap-2">
           {[1, 2, 3].map(s => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-500 ease-out ${s === step ? 'w-8 bg-rose-500' : 'w-2 bg-gray-200 dark:bg-slate-700'}`}
              />
           ))}
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={toggleLang} className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-rose-500 transition uppercase">
          {lang}
        </button>
        <button onClick={() => setIsDarkMode(!isDarkMode)} className="text-gray-500 dark:text-yellow-500 hover:text-rose-500 transition">
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  const renderFooter = () => (
    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent dark:from-slate-900 dark:via-slate-900 z-20 pt-10">
      <button 
        onClick={step === 3 ? handleFinish : () => setStep(step + 1)}
        disabled={(step === 1 && !formData.recipientName) || (step === 3 && !formData.poem) || isGenerating}
        className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] text-lg ${
          (step === 1 && !formData.recipientName) || (step === 3 && !formData.poem) || isGenerating
          ? 'bg-gray-200 dark:bg-slate-800 text-gray-400 cursor-not-allowed shadow-none' 
          : 'bg-rose-500 hover:bg-rose-600 shadow-rose-200 dark:shadow-none'
        }`}
      >
        {isGenerating ? (
          <Sparkles className="w-5 h-5 animate-spin" />
        ) : (
          <>
            {step === 3 ? t.finishCard : t.continue}
            {step !== 3 && <ArrowRight className="w-5 h-5" />}
          </>
        )}
      </button>
    </div>
  );

  // Content for each step
  const renderStepContent = () => {
    switch (step) {
      case AppStep.LANDING:
        return (
          <div className="flex flex-col items-center justify-center min-h-full py-12 px-6 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-rose-400 blur-3xl opacity-20 animate-pulse"></div>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-xl rotate-3 border border-rose-50 dark:border-rose-900/30">
                <Heart className="w-14 h-14 text-rose-500 fill-rose-500" />
              </div>
            </div>
            
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-3 font-serif tracking-tight">
              LoveCard<span className="text-rose-500">.ai</span>
            </h1>
            
            <p className="text-base text-gray-600 dark:text-gray-300 mb-8 max-w-xs mx-auto leading-relaxed">
              {lang === 'tr' 
               ? "Yapay zeka ile duygularını ifade et, en romantik kartı sen hazırla."
               : "Express your feelings with AI, create the most romantic card."}
            </p>
            
            <button 
              onClick={handleStart}
              className="w-full bg-rose-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 dark:shadow-none hover:bg-rose-600 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              {t.createFreeCard}
            </button>
            
            <div className="mt-8 w-full">
              <div className="flex items-center justify-between mb-4">
                 <h3 className="text-sm font-bold text-gray-800 dark:text-white flex items-center gap-2">
                   <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                   {t.communityFavorites}
                 </h3>
              </div>
              
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-4 -mx-6 px-6 no-scrollbar">
                {gallery.map((item) => (
                  <div key={item.id} className="snap-center shrink-0 w-48 bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-rose-400 uppercase">{item.occasion}</span>
                      <div className="flex items-center gap-1 text-gray-400 text-[10px]">
                        <ThumbsUp className="w-3 h-3" /> {item.likes}
                      </div>
                    </div>
                    <p className="text-gray-800 dark:text-gray-200 font-semibold text-sm truncate">To: {item.recipientName}</p>
                    <div className="flex gap-0.5 mt-2">
                       {item.bouquet.slice(0,3).map((f, i) => <span key={i} className="text-xs">{f.icon}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case AppStep.DETAILS:
        return (
          <div className="pt-20 px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.letsStart}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">{t.whoIsFor}</p>
            
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">{t.nameLabel}</label>
                <input 
                  type="text" 
                  value={formData.recipientName}
                  onChange={(e) => handleUpdate('recipientName', e.target.value)}
                  className="w-full p-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition text-lg"
                  placeholder={t.namePlaceholder}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">{t.occasionLabel}</label>
                <div className="grid grid-cols-2 gap-2">
                  {occasionKeys.map((key) => {
                    const occText = t.occasions[key];
                    const isSelected = formData.occasion === occText;
                    return (
                      <button
                        key={key}
                        onClick={() => handleUpdate('occasion', occText)}
                        className={`p-3 rounded-xl text-sm font-medium transition-all duration-200 border ${
                          isSelected 
                          ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-900/30 dark:border-rose-500 dark:text-rose-300' 
                          : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300'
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
          <div className="pt-20 px-6 pb-32 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.designBouquet}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">{t.bouquetInstruction}</p>

            {/* Bouquet Visualizer */}
            <div className="relative mb-6 group shrink-0">
               <div className="absolute inset-0 bg-rose-200 dark:bg-rose-900/20 blur-2xl rounded-full opacity-30"></div>
               <div className="relative bg-white dark:bg-slate-800 rounded-[2rem] h-52 border-2 border-dashed border-rose-100 dark:border-slate-700 flex flex-wrap items-center justify-center p-4 content-center gap-1 shadow-sm overflow-hidden transition-colors">
                  {formData.bouquet.length === 0 && (
                    <div className="text-center text-gray-300 dark:text-slate-600 flex flex-col items-center">
                       <Heart className="w-8 h-8 mb-2" />
                       <span className="text-xs font-medium uppercase tracking-wide">{t.emptyBasket}</span>
                    </div>
                  )}
                  {formData.bouquet.map((flower, idx) => (
                    <button 
                      key={`${flower.id}-${idx}`} 
                      onClick={() => toggleFlower(flower)}
                      className="text-4xl hover:scale-110 active:scale-75 transition-transform animate-in zoom-in duration-300 cursor-pointer"
                    >
                      {flower.icon}
                    </button>
                  ))}
               </div>
               {formData.bouquet.length > 0 && (
                  <button 
                    onClick={() => handleUpdate('bouquet', [])}
                    className="absolute -bottom-3 right-4 bg-white dark:bg-slate-700 text-xs text-rose-500 dark:text-rose-400 px-3 py-1 rounded-full shadow-sm border border-gray-100 dark:border-slate-600 hover:bg-rose-50 transition"
                  >
                    Clear
                  </button>
               )}
            </div>

            {/* Scrollable Grid */}
            <div className="grid grid-cols-3 gap-2 overflow-y-auto no-scrollbar pb-4">
              {FLOWERS.map((flower, index) => {
                const isSelected = formData.bouquet.find(f => f.id === flower.id);
                const flowerKey = flowerKeys[index];
                
                return (
                  <button
                    key={flower.id}
                    onClick={() => toggleFlower(flower)}
                    className={`p-2 py-4 rounded-xl border transition-all active:scale-95 flex flex-col items-center gap-2 ${
                      isSelected 
                      ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-400' 
                      : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-rose-200'
                    }`}
                  >
                    <span className="text-3xl filter drop-shadow-sm">{flower.icon}</span>
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase text-center">{flowerKey ? t.flowers[flowerKey] : flower.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        );

      case AppStep.AI_STUDIO:
        return (
          <div className="pt-20 px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 font-serif">{t.aiStudio}</h2>
             <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">{t.aiInstruction}</p>
             
             {/* Result Card */}
             <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 mb-6 relative overflow-hidden min-h-[160px] flex flex-col justify-center">
               {isGenerating ? (
                 <div className="flex flex-col items-center justify-center space-y-3">
                   <Sparkles className="w-8 h-8 text-rose-500 animate-spin" />
                   <p className="text-rose-500 text-xs font-bold animate-pulse uppercase tracking-widest">{t.aiGenerating}</p>
                 </div>
               ) : formData.poem ? (
                 <>
                   <div className="flex justify-between items-start mb-2 border-b border-gray-100 dark:border-slate-700 pb-2">
                     <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.aiPoemTitle}</h3>
                     <button onClick={handleGenerateAI} className="text-gray-400 hover:text-rose-500 transition">
                        <RotateCcw className="w-4 h-4" />
                     </button>
                   </div>
                   <p className="text-gray-700 dark:text-gray-300 italic font-serif text-sm leading-relaxed">
                     {formData.poem}
                   </p>
                 </>
               ) : (
                 <div className="text-center">
                    <button 
                      onClick={handleGenerateAI}
                      className="bg-gray-900 dark:bg-white dark:text-slate-900 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition flex items-center gap-2 mx-auto"
                    >
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      {t.writeMagicPoem}
                    </button>
                 </div>
               )}
             </div>

             <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">{t.backgroundMusic}</h3>
             <div className="space-y-2">
               {MUSIC_TRACKS.map(track => (
                 <button
                   key={track.id}
                   onClick={() => handleUpdate('music', track)}
                   className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all border ${
                     formData.music?.id === track.id 
                     ? 'bg-white dark:bg-slate-800 border-rose-400 ring-1 ring-rose-400' 
                     : 'bg-transparent border-transparent hover:bg-white/50 dark:hover:bg-slate-800/50'
                   }`}
                 >
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${track.color}`}>
                     {track.icon}
                   </div>
                   <div className="flex-1 text-left">
                     <div className="font-bold text-gray-800 dark:text-gray-200 text-sm">{track.name}</div>
                   </div>
                   {formData.music?.id === track.id && <Check className="w-4 h-4 text-rose-500" />}
                 </button>
               ))}
             </div>
          </div>
        );

      case AppStep.PREVIEW:
        return (
          <div className="flex flex-col items-center justify-center h-full p-6 animate-in zoom-in duration-500">
             <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-1">{t.looksAmazing}</h2>
               <p className="text-gray-500 dark:text-gray-400 text-sm">{t.readyToShare}</p>
             </div>

             <div className="w-full aspect-[3/4] max-h-[400px] mb-6 shadow-2xl rounded-2xl overflow-hidden border-4 border-white dark:border-slate-700">
                <div className="transform scale-[0.6] origin-top-left w-[166%] h-[166%]">
                   <RecipientCard data={formData} previewMode={false} />
                </div>
             </div>

             <div className="flex gap-2 w-full">
                <button 
                  onClick={handleWhatsappShare}
                  className="flex-1 bg-[#25D366] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-100 dark:shadow-none hover:bg-[#1ebc57] active:scale-95 transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp
                </button>
                <button 
                  onClick={() => setStep(AppStep.RECIPIENT_VIEW)}
                  className="flex-1 bg-white dark:bg-slate-800 text-gray-700 dark:text-white border border-gray-200 dark:border-slate-700 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-700 active:scale-95 transition"
                >
                  <Share2 className="w-5 h-5" />
                  {t.openCard}
                </button>
             </div>
             <button onClick={() => setStep(AppStep.LANDING)} className="mt-4 text-gray-400 hover:text-gray-600 text-xs">{t.backToHome}</button>
          </div>
        );
      
      case AppStep.RECIPIENT_VIEW:
        return (
           <div className="fixed inset-0 z-50 bg-rose-50 dark:bg-slate-950 overflow-y-auto">
             <RecipientCard data={formData} />
             <button 
                onClick={() => setStep(AppStep.PREVIEW)}
                className="fixed top-6 right-6 bg-black/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-black/40 transition z-50"
             >
                <X className="w-6 h-6" />
             </button>
           </div>
        );

      default:
        return null;
    }
  };

  // --- MAIN APP LAYOUT ---
  return (
    <div className={`min-h-screen w-full flex items-center justify-center transition-colors duration-500 ${step === AppStep.RECIPIENT_VIEW ? 'bg-black' : 'bg-rose-100 dark:bg-slate-950'}`}>
      
      {step !== AppStep.RECIPIENT_VIEW && <BackgroundPattern />}
      {showProModal && <ProModal onClose={() => setShowProModal(false)} />}

      {/* PHONE FRAME CONTAINER 
          On Mobile: Full screen (h-full w-full)
          On Desktop: Fixed width/height, rounded borders, shadow
      */}
      <div 
        className={`
          relative w-full h-[100dvh] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl 
          transition-all duration-500 overflow-hidden flex flex-col shadow-2xl
          md:w-[400px] md:h-[800px] md:rounded-[3rem] md:border-[8px] md:border-gray-900/10 dark:md:border-slate-800
        `}
      >
        {/* Only show header/footer if we are NOT in Recipient View */}
        {step !== AppStep.RECIPIENT_VIEW && (
          <>
            {renderHeader()}
            
            {/* Scrollable Content Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth no-scrollbar"
            >
              {renderStepContent()}
            </div>

            {/* Sticky Footer for Steps 1-3 */}
            {step > 0 && step < 4 && renderFooter()}
          </>
        )}

        {/* Recipient View takes over entire container */}
        {step === AppStep.RECIPIENT_VIEW && renderStepContent()}
      </div>
    </div>
  );
}
