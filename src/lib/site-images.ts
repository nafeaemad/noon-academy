// Replaceable site images. Add a key here to make another image editable.
export const SITE_IMAGES = {
  hero: {
    label: "صورة الصفحة الرئيسية (الصورة المقوّسة)",
    fallback: "https://images.pexels.com/photos/34427193/pexels-photo-34427193.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=850&w=720",
  },
} as const;
export type SiteImageKey = keyof typeof SITE_IMAGES;
export const isSiteImageKey = (k: string): k is SiteImageKey => Object.prototype.hasOwnProperty.call(SITE_IMAGES, k);
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
