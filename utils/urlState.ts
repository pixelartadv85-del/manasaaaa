import { CardData, DEFAULT_CARD } from '../types';
import LZString from 'lz-string';

// Mapping to shorten JSON keys (Minification)
const KEY_MAP: Record<string, string> = {
  fullName: 'n',
  jobTitle: 'j',
  companyName: 'c',
  bio: 'b',
  email: 'e',
  phone: 'p',
  phone2: 'p2', // New
  website: 'w',
  location: 'l',
  locationUrl: 'lu', // New
  themeColor: 'tc',
  avatarUrl: 'a',
  coverUrl: 'cv',
  footerText: 'ft', // New
  socials: 's',
  // Socials sub-keys
  whatsapp: 'wa',
  linkedin: 'li',
  instagram: 'ig',
  twitter: 'tw',
  facebook: 'fb'
};

// Reverse map for decoding
const REVERSE_KEY_MAP = Object.fromEntries(
  Object.entries(KEY_MAP).map(([k, v]) => [v, k])
);

export const encodeCardData = (data: CardData): string => {
  try {
    // 1. Minify: Rename keys to single letters and remove empty values
    const minified: any = {};
    
    // Helper to check if value is empty
    const isEmpty = (v: any) => v === "" || v === null || v === undefined;

    for (const [key, value] of Object.entries(data)) {
      const shortKey = KEY_MAP[key] || key;
      
      if (key === 'socials') {
        const socialObj: any = {};
        let hasSocials = false;
        for (const [sKey, sValue] of Object.entries(value as any)) {
           if (!isEmpty(sValue)) {
             socialObj[KEY_MAP[sKey] || sKey] = sValue;
             hasSocials = true;
           }
        }
        if (hasSocials) minified[shortKey] = socialObj;
      } else {
        if (!isEmpty(value)) {
          minified[shortKey] = value;
        }
      }
    }

    const json = JSON.stringify(minified);
    
    // 2. Compress: Use LZString for high compression
    return LZString.compressToEncodedURIComponent(json);
  } catch (e) {
    console.error("Error encoding data", e);
    return "";
  }
};

export const decodeCardData = (hash: string): CardData | null => {
  try {
    if (!hash) return null;

    let cleanHash = "";

    // Robust extraction of the 'data' parameter from the hash
    // Works with #/?data=XYZ or #?data=XYZ or just data=XYZ
    const dataIndex = hash.indexOf('data=');
    if (dataIndex !== -1) {
      // Extract everything after data=
      const afterData = hash.substring(dataIndex + 5); // 5 is length of 'data='
      // If there are other parameters separated by &, stop there
      const ampIndex = afterData.indexOf('&');
      cleanHash = ampIndex !== -1 ? afterData.substring(0, ampIndex) : afterData;
    } else {
      // If no data= prefix, try treating the whole thing (minus #) as the code
      cleanHash = hash.replace(/^#\/?\??/, '');
    }
    
    if (!cleanHash) return null;

    // 1. Decompress
    let json = LZString.decompressFromEncodedURIComponent(cleanHash);
    
    // Fallback logic
    if (!json) {
       try {
         // Try standard decompression (sometimes URL encoding changes slightly)
         json = LZString.decompressFromEncodedURIComponent(decodeURIComponent(cleanHash));
       } catch (e) {
         // ignore
       }
    }

    // Legacy Fallback (Base64)
    if (!json) {
       try {
         const base64 = decodeURIComponent(cleanHash);
         json = decodeURIComponent(escape(atob(base64)));
       } catch (e) {
         return null;
       }
    }

    if (!json) return null;

    const minified = JSON.parse(json);
    
    // 2. Un-Minify: Restore original keys
    const restored: any = { ...DEFAULT_CARD };
    
    for (const [shortKey, value] of Object.entries(minified)) {
       const originalKey = REVERSE_KEY_MAP[shortKey];
       if (originalKey === 'socials') {
          const restoredSocials: any = {};
          for (const [sShortKey, sValue] of Object.entries(value as any)) {
             const sOriginalKey = REVERSE_KEY_MAP[sShortKey];
             if (sOriginalKey) restoredSocials[sOriginalKey] = sValue;
          }
          restored.socials = restoredSocials;
       } else if (originalKey) {
          restored[originalKey] = value;
       }
    }

    return restored as CardData;
  } catch (e) {
    console.error("Error decoding data", e);
    return null;
  }
};