import { CardData } from '../types';

export const generateOfflineHTML = (data: CardData): string => {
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

  // Create social links HTML
  const socialLinksHtml = `
    ${socials.whatsapp ? `<a href="https://wa.me/${socials.whatsapp}" target="_blank" class="social-btn" style="background-color: #22c55e;">WA</a>` : ''}
    ${socials.linkedin ? `<a href="${socials.linkedin}" target="_blank" class="social-btn" style="background-color: #0077b5;">in</a>` : ''}
    ${socials.twitter ? `<a href="${socials.twitter}" target="_blank" class="social-btn" style="background-color: #000000;">X</a>` : ''}
    ${socials.instagram ? `<a href="${socials.instagram}" target="_blank" class="social-btn" style="background-color: #e1306c;">Ig</a>` : ''}
    ${socials.facebook ? `<a href="${socials.facebook}" target="_blank" class="social-btn" style="background-color: #1877F2;">Fb</a>` : ''}
  `;

  // Create VCard logic script
  let vcardBody = `BEGIN:VCARD\\nVERSION:3.0\\nFN:${fullName}\\nTITLE:${jobTitle}\\nORG:${companyName}\\nTEL;TYPE=CELL:${phone}`;
  if (phone2) {
    vcardBody += `\\nTEL;TYPE=WORK,VOICE:${phone2}`;
  }
  vcardBody += `\\nEMAIL:${email}\\nURL:${website}\\nEND:VCARD`;

  const vcardScript = `
    function downloadVCard() {
      const vcard = "${vcardBody}";
      const blob = new Blob([vcard], { type: 'text/vcard' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = "${fullName}.vcf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  `;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${fullName} - بطاقة رقمية</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Cairo', sans-serif; background-color: #f3f4f6; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
        .card-container { width: 100%; max-width: 450px; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1); position: relative; }
        .cover { height: 160px; background-image: url('${coverUrl}'); background-size: cover; background-position: center; }
        .profile-img { width: 120px; height: 120px; border-radius: 50%; border: 4px solid white; object-fit: cover; background: white; margin-top: -60px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .social-btn { width: 45px; height: 45px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; text-decoration: none; transition: transform 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .social-btn:hover { transform: scale(1.1); }
        .action-row { display: flex; justify-content: space-between; align-items: flex-end; padding: 0 20px; position: relative; }
        .save-btn { background-color: ${themeColor}; color: white; padding: 8px 16px; border-radius: 9999px; font-size: 14px; font-weight: bold; border: none; cursor: pointer; display: flex; align-items: center; gap: 5px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 10px; }
        .info-row { display: flex; justify-content: space-between; align-items: center; padding: 12px; margin-bottom: 10px; background: #f9fafb; border-radius: 12px; text-decoration: none; color: inherit; border: 1px solid #e5e7eb; transition: background 0.2s; }
        .info-row:hover { background: #f3f4f6; }
        .icon-circle { width: 35px; height: 35px; border-radius: 50%; background-color: ${themeColor}; color: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    </style>
</head>
<body>

    <div class="card-container">
        <!-- Cover -->
        <div class="cover"></div>

        <!-- Header -->
        <div class="action-row">
            <img src="${avatarUrl}" alt="${fullName}" class="profile-img">
            <button onclick="downloadVCard()" class="save-btn">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
                حفظ جهة الاتصال
            </button>
        </div>

        <!-- Info -->
        <div style="padding: 20px; text-align: right;">
            <h1 style="font-size: 24px; font-weight: 700; color: #111827; margin: 0;">${fullName}</h1>
            <p style="color: ${themeColor}; font-weight: 600; margin: 5px 0 0 0;">${jobTitle} ${companyName ? `<span style="color: #6b7280;">| ${companyName}</span>` : ''}</p>
            
            ${bio ? `<div style="margin-top: 15px; padding: 12px; background: #f9fafb; border-radius: 10px; color: #4b5563; font-size: 14px; line-height: 1.6;">${bio}</div>` : ''}

            <div style="margin-top: 25px;">
                ${phone ? `
                <a href="tel:${phone}" class="info-row">
                    <span style="font-weight: 600; color: #374151; direction: ltr;">${phone}</span>
                    <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></div>
                </a>` : ''}
                
                ${phone2 ? `
                <a href="tel:${phone2}" class="info-row">
                    <span style="font-weight: 600; color: #374151; direction: ltr;">${phone2}</span>
                    <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></div>
                </a>` : ''}

                ${email ? `
                <a href="mailto:${email}" class="info-row">
                    <span style="font-weight: 600; color: #374151; word-break: break-all;">${email}</span>
                    <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg></div>
                </a>` : ''}

                ${website ? `
                <a href="${website.startsWith('http') ? website : 'https://' + website}" target="_blank" class="info-row">
                    <span style="font-weight: 600; color: #374151; word-break: break-all;">${website}</span>
                    <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg></div>
                </a>` : ''}

                ${location ? `
                  ${locationUrl ? 
                    `<a href="${locationUrl}" target="_blank" class="info-row">
                        <span style="font-weight: 600; color: #374151; text-decoration: underline; text-decoration-style: dotted;">${location}</span>
                        <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg></div>
                    </a>`
                    : 
                    `<div class="info-row">
                        <span style="font-weight: 600; color: #374151;">${location}</span>
                        <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg></div>
                    </div>`
                  }
                ` : ''}
            </div>

            <div style="margin-top: 30px; text-align: center;">
                <p style="color: #9ca3af; font-size: 12px; margin-bottom: 15px; font-weight: bold;">تواصل معي عبر</p>
                <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
                   ${socialLinksHtml}
                </div>
            </div>

            <div style="margin-top: 40px; text-align: center; color: #d1d5db; font-size: 12px; padding-bottom: 10px;">
                <p>${footerText || "صُممت بواسطة منصة بطاقتي"}</p>
            </div>
        </div>
    </div>

    <script>
        ${vcardScript}
    </script>
</body>
</html>`;
};