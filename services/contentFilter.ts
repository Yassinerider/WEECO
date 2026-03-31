import { getSupabaseClient } from '@/template';

// Client-side pre-filter with common patterns for phone/email detection
const PHONE_PATTERNS = [
  /\+?\d[\d\s\-().]{7,}/g,
  /\b0[5-7]\d{8}\b/g,
  /\b\d{2}[\s.-]\d{2}[\s.-]\d{2}[\s.-]\d{2}[\s.-]\d{2}\b/g,
  /zero|one|two|three|four|five|six|seven|eight|nine/gi,
  /zéro|un|deux|trois|quatre|cinq|six|sept|huit|neuf/gi,
  /واحد|اثنين|ثلاثة|أربعة|خمسة|ستة|سبعة|ثمانية|تسعة|صفر/g,
];

const EMAIL_PATTERNS = [
  /[\w.+-]+@[\w-]+\.[\w.]+/gi,
  /[\w.+-]+\s*@\s*[\w-]+\s*\.\s*[\w.]+/gi,
  /[\w.+-]+\s*\(at\)\s*[\w-]+\s*\(dot\)\s*[\w]+/gi,
  /[\w.+-]+\s*\[at\]\s*[\w-]+\s*\[dot\]\s*[\w]+/gi,
  /arobase|arrobas/gi,
];

const CONTACT_KEYWORDS = [
  /mon\s*(numero|tel|telephone|email|mail|whatsapp|signal|telegram)/gi,
  /contacte[z-]?\s*moi\s*(sur|via|par)/gi,
  /appel(e[z]?)?\s*moi/gi,
  /ecri(s|vez)\s*moi\s*(sur|a)/gi,
  /voici\s*mon\s*(contact|numero)/gi,
  /my\s*(number|phone|email|whatsapp)/gi,
  /call\s*me\s*(at|on)/gi,
  /reach\s*me\s*(at|on)/gi,
  /رقمي|اتصل\s*بي|واتساب/g,
  /numéro|téléphone/gi,
];

export function quickContactCheck(text: string): boolean {
  for (const pattern of [...PHONE_PATTERNS, ...EMAIL_PATTERNS, ...CONTACT_KEYWORDS]) {
    if (pattern.test(text)) {
      pattern.lastIndex = 0;
      return true;
    }
    pattern.lastIndex = 0;
  }
  return false;
}

export function censorContactInfo(text: string): string {
  let censored = text;

  // Replace email patterns
  for (const pattern of EMAIL_PATTERNS) {
    censored = censored.replace(pattern, 'xxxxx');
    pattern.lastIndex = 0;
  }

  // Replace phone patterns
  for (const pattern of PHONE_PATTERNS) {
    censored = censored.replace(pattern, (match) => {
      if (match.length < 6) return match;
      return 'x'.repeat(match.length);
    });
    pattern.lastIndex = 0;
  }

  return censored;
}

export async function aiContentCheck(text: string): Promise<{ isBlocked: boolean; censoredText: string; reason: string }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('content-filter', {
      body: { text },
    });

    if (error) {
      // Fallback to local check
      const hasContact = quickContactCheck(text);
      return {
        isBlocked: hasContact,
        censoredText: hasContact ? censorContactInfo(text) : text,
        reason: hasContact ? 'Contact info detected' : '',
      };
    }

    return data;
  } catch {
    const hasContact = quickContactCheck(text);
    return {
      isBlocked: hasContact,
      censoredText: hasContact ? censorContactInfo(text) : text,
      reason: hasContact ? 'Contact info detected' : '',
    };
  }
}
