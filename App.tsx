import React, { useEffect, useState } from 'react';
import CardPreview from './components/CardPreview';
import CardEditor from './components/CardEditor';
import { CardData, DEFAULT_CARD } from './types';
import { decodeCardData, encodeCardData } from './utils/urlState';
import { EditIcon, ShareIcon, DownloadIcon } from './components/Icons';
import { generateOfflineHTML } from './utils/htmlGenerator';

// New Icon for the header button
const PlusIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

const InstallIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
);

const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"></polyline></svg>
);

function App() {
  const [mode, setMode] = useState<'edit' | 'view'>('edit');
  const [cardData, setCardData] = useState<CardData>(DEFAULT_CARD);
  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 1. Check if we are viewing a specific card (View Mode)
    const hash = window.location.hash;
    if (hash && hash.includes('data=')) {
      const decoded = decodeCardData(hash);
      if (decoded) {
        setCardData(decoded);
        setMode('view');
        setIsLoaded(true);
        return; // Don't load draft if we are viewing a specific link
      }
    }

    // 2. If not viewing a link, Load draft from LocalStorage (Edit Mode)
    const savedDraft = localStorage.getItem('batakati_draft');
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        setCardData(parsed);
      } catch (e) {
        console.error("Failed to load draft", e);
      }
    }
    setIsLoaded(true);

    // Capture the PWA install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Auto-Save Effect
  useEffect(() => {
    if (isLoaded && mode === 'edit') {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('batakati_draft', JSON.stringify(cardData));
        setIsSaved(true);
      }, 1000); // Save after 1 second of no typing

      setIsSaved(false); // Mark as unsaved while typing

      return () => clearTimeout(timeoutId);
    }
  }, [cardData, mode, isLoaded]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleGenerateLink = () => {
    const encoded = encodeCardData(cardData);
    const currentHref = window.location.href;
    const baseUrl = currentHref.split('#')[0].split('?')[0];
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const fullUrl = `${cleanBaseUrl}/#/?data=${encoded}`;
    setGeneratedLink(fullUrl);
    setShowLinkModal(true);
  };

  const handleDownloadOffline = () => {
    const htmlContent = generateOfflineHTML(cardData);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = cardData.fullName ? `card-${cardData.fullName.replace(/\s+/g, '-')}.html` : 'digital-card.html';
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleNewCard = () => {
    if (window.confirm('هل أنت متأكد؟ سيتم مسح البيانات الحالية للبدء بكرت جديد لزبون آخر.')) {
      const emptyCard = DEFAULT_CARD;
      setCardData(emptyCard);
      // Immediately clear storage
      localStorage.removeItem('batakati_draft');
      setGeneratedLink('');
      setMode('edit');
      window.location.hash = '';
      window.history.pushState({}, document.title, window.location.pathname);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink).then(() => {
      alert('تم نسخ الرابط بنجاح!');
    }).catch(() => {
      const input = document.getElementById('link-input') as HTMLInputElement;
      if (input) {
        input.select();
        document.execCommand('copy');
        alert('تم نسخ الرابط');
      }
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `بطاقة ${cardData.fullName}`,
          text: `تفضل بزيارة البطاقة الرقمية الخاصة بي`,
          url: generatedLink,
        });
      } catch (err) {
        console.log('Share cancelled or failed', err);
      }
    } else {
      copyToClipboard();
    }
  };

  if (!isLoaded) return null; // Prevent flicker

  // Client View Mode
  if (mode === 'view') {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
        <CardPreview data={cardData} />
        <div className="mt-8 flex flex-col items-center gap-4 print:hidden">
           <button 
             onClick={() => {
               setCardData(DEFAULT_CARD);
               setMode('edit');
               window.location.hash = '';
               history.pushState("", document.title, window.location.pathname + window.location.search);
             }}
             className="text-gray-500 hover:text-gray-800 underline text-sm flex items-center gap-2"
           >
             <EditIcon className="w-4 h-4" />
             اصنع بطاقتك الخاصة
           </button>
        </div>
      </div>
    );
  }

  // Admin Dashboard Mode
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 py-3 px-6 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-blue-200 shadow-lg">B</div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-gray-800 tracking-tight leading-none">بطاقتي <span className="text-blue-600">Pro</span></h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-gray-400 font-medium bg-gray-100 px-1.5 rounded">منصة المصمم</span>
                {isSaved ? (
                  <span className="text-[10px] text-green-600 font-bold flex items-center gap-1 animate-in fade-in">
                    <CheckIcon className="w-3 h-3" />
                    تم الحفظ تلقائياً
                  </span>
                ) : (
                  <span className="text-[10px] text-orange-400 font-bold animate-pulse">جاري الحفظ...</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {deferredPrompt && (
               <button 
                onClick={handleInstallClick}
                className="hidden md:flex bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-bold transition items-center gap-2 border border-blue-200"
                title="تثبيت التطبيق على الكمبيوتر"
               >
                 <InstallIcon className="w-4 h-4" />
                 <span>تثبيت المنصة</span>
               </button>
             )}

             <button 
              onClick={handleNewCard}
              className="bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 shadow-lg shadow-gray-200"
            >
              <PlusIcon className="w-4 h-4" />
              <span className="hidden sm:inline">كرت زبون جديد</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-80px)]">
        
        {/* Left Column: Editor */}
        <div className="lg:col-span-7 h-full overflow-hidden flex flex-col">
          <CardEditor 
            data={cardData} 
            onChange={setCardData} 
            onGenerateLink={handleGenerateLink}
          />
        </div>

        {/* Right Column: Preview */}
        <div className="hidden lg:flex lg:col-span-5 items-start justify-center pt-10 sticky top-24">
          <div className="scale-90 transform origin-top">
             <CardPreview data={cardData} isPreview={true} />
             <p className="text-center mt-4 text-gray-400 text-sm font-medium">معاينة حية (تصميم الزبون)</p>
          </div>
        </div>
      </main>

      {/* Modal for sharing link */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in duration-200 overflow-y-auto max-h-[90vh]">
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">البطاقة جاهزة للتسليم!</h3>
            <p className="text-gray-500 text-sm mb-6 text-center">كيف ترغب بتسليم البطاقة للزبون؟</p>

            {/* Option 1: URL */}
            <div className="bg-gray-50 p-3 rounded-lg flex flex-col gap-3 mb-4 border border-gray-200">
              <label className="text-xs font-bold text-gray-500">رابط إلكتروني (للمعاينة السريعة)</label>
              <div className="relative">
                 <input 
                    id="link-input"
                    readOnly 
                    value={generatedLink} 
                    onClick={(e) => e.currentTarget.select()}
                    dir="ltr"
                    className="bg-white border border-gray-300 text-gray-600 text-xs rounded p-3 outline-none font-mono w-full pr-10"
                  />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleNativeShare}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center gap-2"
                >
                  <ShareIcon className="w-4 h-4" />
                  مشاركة
                </button>
                <button 
                  onClick={copyToClipboard}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg text-sm font-bold transition"
                >
                  نسخ
                </button>
              </div>
            </div>

             {/* Option 2: Download File (Offline) */}
             <div className="border-t border-gray-200 pt-4 bg-green-50/50 -mx-6 px-6 pb-2 mt-6">
                <div className="flex items-center gap-2 mb-3 mt-4">
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full">الأفضل للزبائن</span>
                    <p className="text-xs text-gray-500 font-bold">تسليم الملف النهائي</p>
                </div>
                
                <button 
                  onClick={handleDownloadOffline}
                  className="w-full bg-gray-900 hover:bg-black text-white px-4 py-3 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg ring-4 ring-gray-100"
                >
                  <DownloadIcon className="w-5 h-5" />
                  تحميل البطاقة كملف HTML
                </button>
                <p className="text-[11px] text-center text-gray-500 mt-3 leading-relaxed">
                  هذا الملف هو "المنتج النهائي". قم بتحميله وإرساله للزبون عبر واتساب.<br/>
                  الزبون يحتفظ بالملف للأبد ويعمل معه بدون إنترنت.
                </p>
             </div>

            <div className="flex justify-end mt-4">
              <button 
                onClick={() => setShowLinkModal(false)}
                className="text-gray-500 hover:bg-gray-100 px-4 py-2 rounded-lg transition text-sm"
              >
                إغلاق وتابعة العمل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;