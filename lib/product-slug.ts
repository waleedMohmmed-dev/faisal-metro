// Arabic character to Latin transliteration map
const ARABIC_TO_LATIN: { [key: string]: string } = {
  "ا": "", "أ": "a", "إ": "i", "آ": "a", "ئ": "i", "ؤ": "o", "ء": "",
  "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh",
  "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh",
  "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "", "غ": "gh",
  "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
  "ه": "h", "و": "w", "ي": "y", "ى": "h", "ة": "h",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9"
};

/**
 * Convert Arabic characters to Latin equivalents and normalize to slug format
 * @param name - Product name (Arabic, English, or mixed)
 * @returns Normalized slug base string
 */
function toSlugBase(name: string): string {
  let result = name.toLowerCase();
  
  // Replace Arabic characters with Latin equivalents
  for (const [arabic, latin] of Object.entries(ARABIC_TO_LATIN)) {
    result = result.replace(new RegExp(arabic, "g"), latin);
  }
  
  // Remove any remaining non-alphanumeric characters except hyphens
  result = result.replace(/[^a-z0-9]+/g, "-");
  
  // Remove leading/trailing hyphens
  result = result.replace(/(^-|-$)/g, "");
  
  return result;
}

/**
 * Generate a product slug from a name with fallback mechanisms
 * @param name - Product name
 * @param fallbackId - Optional fallback identifier (UUID or product ID)
 * @returns Valid, non-empty slug
 */
export function generateProductSlug(name: string, fallbackId?: string): string {
  // Generate base slug from name
  let baseSlug = toSlugBase(name);
  
  // If base is empty, use fallback
  if (!baseSlug) {
    if (fallbackId) {
      baseSlug = `product-${fallbackId.trim().replace(/[^a-z0-9]/g, "")}`;
    } else {
      // Generate random fallback if no ID provided
      const random = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      baseSlug = `product-${random}`;
    }
  }
  
  return baseSlug;
}

/**
 * Resolve unique slug by appending suffix if needed
 * @param baseSlug - Base slug to check
 * @param existingSlugs - Array of existing slugs
 * @returns Unique slug
 */
export function resolveUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  if (!existingSlugs.includes(baseSlug)) {
    return baseSlug;
  }
  
  let counter = 2;
  let uniqueSlug = `${baseSlug}-${counter}`;
  
  while (existingSlugs.includes(uniqueSlug)) {
    counter++;
    uniqueSlug = `${baseSlug}-${counter}`;
  }
  
  return uniqueSlug;
}

/**
 * Validate slug format
 * @param slug - Slug to validate
 * @returns True if valid
 */
export function isSlugValid(slug: string): boolean {
  return slug.length > 0 && 
         slug.length <= 200 && 
         /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Check if error is a unique constraint violation
 * @param error - Error to check
 * @returns True if unique constraint violation
 */
export function isUniqueViolation(error: unknown): boolean {
  if (!error) return false;
  
  // Check for Postgres unique constraint error code
  if (typeof error === 'object' && 'code' in error && error.code === "23505") return true;
  
  // Check for error message containing unique constraint keywords
  if (typeof error === 'object' && 'message' in error && 
      typeof error.message === 'string' && 
      /duplicate key|products_slug_key|UNIQUE/i.test(error.message)) {
    return true;
  }
  
  return false;
}