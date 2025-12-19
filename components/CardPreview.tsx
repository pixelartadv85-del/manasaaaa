import React from 'react';
import { CardData } from '../types';
import { PhoneIcon, MailIcon, GlobeIcon, MapPinIcon, DownloadIcon } from './Icons';

interface CardPreviewProps {
  data: CardData;
  isPreview?: boolean;
}

const CardPreview: React.FC<CardPreviewProps> = ({ data, isPreview = false }) => {
  const {
    fullName,
    jobTitle,
    companyName,
    bio,
    email,
    phone,
    phone2,
    website,
    location,
    locationUrl,
    themeColor,
    avatarUrl,
    coverUrl,
    footerText,
    socials
  } = data;

  const handleSaveContact = () => {
    // Basic VCard generation with both phones
    let vcard = `BEGIN:VCARD
VERSION:3.0
FN:${fullName}
TITLE:${jobTitle}
ORG:${companyName}
TEL;TYPE=CELL:${phone}`;
    
    if (phone2) {
      vcard += `\nTEL;TYPE=WORK,VOICE:${phone2}`;
    }

    vcard += `
EMAIL:${email}
URL:${website}
END:VCARD`;

    const blob = new Blob([vcard], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fullName || 'contact'}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`w-full max-w-md bg-white shadow-2xl overflow-hidden relative min-h-[600px] ${isPreview ? 'rounded-3xl border-8 border-gray-800' : 'rounded-none sm:rounded-xl'}`}>
      
      {/* Cover Image */}
      <div className="h-32 w-full bg-gray-200 bg-cover bg-center" style={{ backgroundImage: `url(${coverUrl})` }}>
        <div className="w-full h-full bg-black/20"></div>
      </div>

      {/* Profile Section */}
      <div className="px-6 relative pb-6">
        <div className="relative -mt-16 mb-4 flex justify-between items-end">
          <img 
            src={avatarUrl} 
            alt={fullName} 
            className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover bg-white"
          />
           <button 
            onClick={handleSaveContact}
            className="mb-2 px-4 py-2 rounded-full shadow-md text-white flex items-center gap-2 text-sm font-bold transition-transform active:scale-95"
            style={{ backgroundColor: themeColor }}
          >
            <DownloadIcon className="w-4 h-4" />
            <span>حفظ جهة الاتصال</span>
          </button>
        </div>

        <div className="text-right">
          <h1 className="text-2xl font-bold text-gray-900">{fullName || "اسمك هنا"}</h1>
          <p className="text-sm font-medium opacity-80" style={{ color: themeColor }}>
            {jobTitle || "المسمى الوظيفي"} 
            {companyName && <span className="text-gray-500"> | {companyName}</span>}
          </p>
        </div>

        {/* Bio */}
        {bio && (
          <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-600 leading-relaxed text-right">
            {bio}
          </div>
        )}

        {/* Contact Actions */}
        <div className="mt-6 flex flex-col gap-3">
          {phone && (
            <a href={`tel:${phone}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100 group">
              <span className="text-gray-700 font-medium group-hover:text-gray-900 ltr">{phone}</span>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                <PhoneIcon className="w-5 h-5" />
              </div>
            </a>
          )}

          {phone2 && (
            <a href={`tel:${phone2}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100 group">
              <span className="text-gray-700 font-medium group-hover:text-gray-900 ltr">{phone2}</span>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                <PhoneIcon className="w-5 h-5" />
              </div>
            </a>
          )}

          {email && (
            <a href={`mailto:${email}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100 group">
              <span className="text-gray-700 font-medium group-hover:text-gray-900 break-all">{email}</span>
               <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                <MailIcon className="w-5 h-5" />
              </div>
            </a>
          )}

           {website && (
            <a href={website.startsWith('http') ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100 group">
              <span className="text-gray-700 font-medium group-hover:text-gray-900 break-all">{website}</span>
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                <GlobeIcon className="w-5 h-5" />
              </div>
            </a>
          )}

          {location && (
            locationUrl ? (
              <a href={locationUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition border border-gray-100 group">
                <span className="text-gray-700 font-medium underline decoration-dotted">{location}</span>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                  <MapPinIcon className="w-5 h-5" />
                </div>
              </a>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                 <span className="text-gray-700 font-medium">{location}</span>
                 <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: themeColor }}>
                  <MapPinIcon className="w-5 h-5" />
                </div>
              </div>
            )
          )}
        </div>

        {/* Social Media */}
        <div className="mt-8">
            <h3 className="text-center text-gray-400 text-xs mb-3 font-semibold uppercase tracking-wider">التواصل الاجتماعي</h3>
            <div className="flex justify-center gap-4 flex-wrap">
              {socials.whatsapp && (
                 <a href={`https://wa.me/${socials.whatsapp}`} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center shadow-md hover:scale-110 transition">
                   <span className="font-bold text-lg">WA</span>
                 </a>
              )}
               {socials.linkedin && (
                 <a href={socials.linkedin} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-[#0077b5] text-white flex items-center justify-center shadow-md hover:scale-110 transition">
                   <span className="font-bold text-lg">in</span>
                 </a>
              )}
              {socials.twitter && (
                 <a href={socials.twitter} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center shadow-md hover:scale-110 transition">
                   <span className="font-bold text-lg">X</span>
                 </a>
              )}
               {socials.instagram && (
                 <a href={socials.instagram} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-pink-600 text-white flex items-center justify-center shadow-md hover:scale-110 transition">
                   <span className="font-bold text-lg">Ig</span>
                 </a>
              )}
              {socials.facebook && (
                 <a href={socials.facebook} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-md hover:scale-110 transition">
                   <span className="font-bold text-lg">Fb</span>
                 </a>
              )}
            </div>
        </div>
        
        {/* Footer */}
        <div className="mt-10 text-center text-xs text-gray-400 pb-2">
          <p>{footerText || "صنع بواسطة منصة بطاقتي"}</p>
        </div>
      </div>
    </div>
  );
};

export default CardPreview;