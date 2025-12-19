import React, { useState } from 'react';
import { CardData } from '../types';
import { SparklesIcon, ShareIcon } from './Icons';
import { generateBio } from '../services/geminiService';

interface CardEditorProps {
  data: CardData;
  onChange: (data: CardData) => void;
  onGenerateLink: () => void;
}

const CardEditor: React.FC<CardEditorProps> = ({ data, onChange, onGenerateLink }) => {
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);

  // Define a consistent style for all inputs: Dark background with White text
  const inputClass = "w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition";

  const handleChange = (field: keyof CardData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleSocialChange = (field: keyof typeof data.socials, value: string) => {
    onChange({ ...data, socials: { ...data.socials, [field]: value } });
  };

  const handleGenerateBio = async () => {
    if (!data.fullName || !data.jobTitle) {
      alert("الرجاء إدخال الاسم والمسمى الوظيفي أولاً");
      return;
    }
    setIsGeneratingBio(true);
    try {
      const bio = await generateBio(data.fullName, data.jobTitle, data.companyName);
      handleChange('bio', bio);
    } catch (error) {
      alert("حدث خطأ أثناء توليد النبذة، يرجى المحاولة لاحقاً");
    } finally {
      setIsGeneratingBio(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">تعديل البطاقة</h2>
        <button 
          onClick={onGenerateLink}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition shadow-sm"
        >
          <ShareIcon className="w-4 h-4" />
          <span>نشر ومشاركة</span>
        </button>
      </div>

      <div className="space-y-6">
        
        {/* Section: Basic Info */}
        <section>
          <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 tracking-wider">المعلومات الأساسية</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="الاسم الكامل"
              value={data.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className={inputClass}
            />
             <input
              type="text"
              placeholder="المسمى الوظيفي"
              value={data.jobTitle}
              onChange={(e) => handleChange('jobTitle', e.target.value)}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="اسم الشركة"
              value={data.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              className={`${inputClass} md:col-span-2`}
            />
          </div>
        </section>

        {/* Section: Bio */}
        <section>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider">نبذة تعريفية</h3>
            <button 
              onClick={handleGenerateBio}
              disabled={isGeneratingBio}
              className="text-xs flex items-center gap-1 text-purple-600 hover:bg-purple-50 px-2 py-1 rounded transition disabled:opacity-50"
            >
              <SparklesIcon className="w-3 h-3" />
              {isGeneratingBio ? 'جارِ الكتابة...' : 'كتابة بالذكاء الاصطناعي'}
            </button>
          </div>
          <textarea
            placeholder="اكتب نبذة قصيرة عنك..."
            value={data.bio}
            onChange={(e) => handleChange('bio', e.target.value)}
            rows={3}
            className={`${inputClass} resize-none`}
          ></textarea>
        </section>

        {/* Section: Contact */}
        <section>
           <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 tracking-wider">بيانات الاتصال</h3>
           <div className="space-y-3">
             <div className="grid grid-cols-1 gap-3">
                <input
                  type="tel"
                  placeholder="رقم الهاتف الأساسي"
                  value={data.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className={inputClass}
                />
                <input
                  type="tel"
                  placeholder="رقم هاتف إضافي (اختياري)"
                  value={data.phone2 || ''}
                  onChange={(e) => handleChange('phone2', e.target.value)}
                  className={inputClass}
                />
             </div>

             <input
              type="email"
              placeholder="البريد الإلكتروني"
              value={data.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={inputClass}
            />
             <input
              type="text"
              placeholder="الموقع الإلكتروني"
              value={data.website}
              onChange={(e) => handleChange('website', e.target.value)}
              className={inputClass}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="اسم المدينة / العنوان"
                value={data.location}
                onChange={(e) => handleChange('location', e.target.value)}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="رابط الخريطة (Google Maps)"
                value={data.locationUrl || ''}
                onChange={(e) => handleChange('locationUrl', e.target.value)}
                className={`${inputClass} dir-ltr text-right`}
              />
            </div>
           </div>
        </section>

        {/* Section: Design */}
        <section>
           <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 tracking-wider">التصميم والمظهر</h3>
           <div className="space-y-3">
             <div>
               <label className="block text-xs text-gray-400 mb-1">لون السمة</label>
               <div className="flex gap-2">
                 <input
                  type="color"
                  value={data.themeColor}
                  onChange={(e) => handleChange('themeColor', e.target.value)}
                  className="w-12 h-12 p-1 rounded cursor-pointer border border-gray-300 bg-white"
                />
                <input 
                  type="text" 
                  value={data.themeColor}
                  onChange={(e) => handleChange('themeColor', e.target.value)}
                  className={`${inputClass} uppercase`}
                  style={{ width: 'auto', flex: 1 }}
                />
               </div>
             </div>
             
             <div>
               <label className="block text-xs text-gray-400 mb-1">رابط الصورة الشخصية</label>
               <input
                type="text"
                placeholder="https://..."
                value={data.avatarUrl}
                onChange={(e) => handleChange('avatarUrl', e.target.value)}
                className={`${inputClass} text-sm dir-ltr`}
              />
             </div>
             <div>
               <label className="block text-xs text-gray-400 mb-1">رابط صورة الغلاف</label>
               <input
                type="text"
                placeholder="https://..."
                value={data.coverUrl}
                onChange={(e) => handleChange('coverUrl', e.target.value)}
                className={`${inputClass} text-sm dir-ltr`}
              />
             </div>
             
             <div>
               <label className="block text-xs text-gray-400 mb-1">توقيع الحقوق (أسفل البطاقة)</label>
               <input
                type="text"
                placeholder="مثال: صمم بواسطة مطبعة النور"
                value={data.footerText || ''}
                onChange={(e) => handleChange('footerText', e.target.value)}
                className={`${inputClass} text-sm`}
              />
             </div>
           </div>
        </section>

         {/* Section: Socials */}
        <section>
           <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 tracking-wider">روابط التواصل الاجتماعي</h3>
           <div className="space-y-3">
             <input
              type="text"
              placeholder="رقم واتساب (مع مفتاح الدولة)"
              value={data.socials.whatsapp || ''}
              onChange={(e) => handleSocialChange('whatsapp', e.target.value)}
              className={inputClass}
            />
             <input
              type="text"
              placeholder="رابط LinkedIn"
              value={data.socials.linkedin || ''}
              onChange={(e) => handleSocialChange('linkedin', e.target.value)}
              className={inputClass}
            />
             <input
              type="text"
              placeholder="رابط Twitter/X"
              value={data.socials.twitter || ''}
              onChange={(e) => handleSocialChange('twitter', e.target.value)}
              className={inputClass}
            />
             <input
              type="text"
              placeholder="رابط Instagram"
              value={data.socials.instagram || ''}
              onChange={(e) => handleSocialChange('instagram', e.target.value)}
              className={inputClass}
            />
           </div>
        </section>
      </div>
    </div>
  );
};

export default CardEditor;