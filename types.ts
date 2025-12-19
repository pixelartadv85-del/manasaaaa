export interface SocialLinks {
  whatsapp?: string;
  linkedin?: string;
  instagram?: string;
  twitter?: string;
  facebook?: string;
}

export interface CardData {
  fullName: string;
  jobTitle: string;
  companyName: string;
  bio: string;
  email: string;
  phone: string;
  phone2?: string; // Added secondary phone
  website: string;
  location: string;
  locationUrl?: string; // Added map link
  themeColor: string; // Hex code
  avatarUrl: string;
  coverUrl: string;
  footerText?: string; // Added custom footer text
  socials: SocialLinks;
}

export const DEFAULT_CARD: CardData = {
  fullName: "",
  jobTitle: "",
  companyName: "",
  bio: "",
  email: "",
  phone: "",
  phone2: "",
  website: "",
  location: "",
  locationUrl: "",
  themeColor: "#2563EB",
  avatarUrl: "https://picsum.photos/200",
  coverUrl: "https://picsum.photos/800/300",
  footerText: "صنع بواسطة منصة بطاقتي",
  socials: {}
};