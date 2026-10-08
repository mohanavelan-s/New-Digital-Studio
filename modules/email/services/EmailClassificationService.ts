import { GoogleGenAI, Type } from "@google/genai";
import { EmailData, EmailCategory, ClassificationResult } from "../types";

export class EmailClassificationService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    this.initGemini();
  }

  private initGemini() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey.trim().length > 0) {
      try {
        this.ai = new GoogleGenAI({
          apiKey: apiKey.trim(),
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build"
            }
          }
        });
      } catch (err) {
        console.warn("Failed initializing GoogleGenAI in EmailClassificationService:", err);
        this.ai = null;
      }
    } else {
      console.log("GEMINI_API_KEY not present, EmailClassificationService will use rule-based heuristic fallback.");
    }
  }

  /**
   * Classify a single email object using Gemini API (or heuristic fallback)
   */
  public async classifyEmail(email: EmailData): Promise<ClassificationResult> {
    // Check if initialized
    if (!this.ai) {
      this.initGemini();
    }

    const attachmentNames = (email.attachments || []).map(a => a.filename || a.originalFileName).filter(Boolean);

    if (this.ai) {
      try {
        const promptText = `
You are an expert AI email classification assistant for "New Digital Photos & Studio", a photo printing, passport photo, framing, and studio business.

Analyze the following incoming email and classify it into EXACTLY ONE of these categories:
- CUSTOMER_ORDER: Emails from customers sending photos, requesting prints/frames/passport photos, asking prices/quotes, asking for photo editing/restoration, studio appointment enquiries, or submitting photos.
- BUSINESS: Transactional/operational messages from vendor platforms (Google, OpenAI, Cloudinary, GitHub, Vercel, Railway, Supabase, Banks, OTPs, utility bills, SaaS services).
- NEWSLETTER: Promotional offers, sales marketing, promotional newsletters, marketing broadcasts from external companies.
- SPAM: Unsolicited junk emails, suspicious link offers, scam/phishing attempts, crypto/lottery spam.
- UNKNOWN: Ambiguous or empty content where category cannot be reasonably determined.

EMAIL DETAILS TO CLASSIFY:
- Sender Name: ${email.fromName || "Unknown"}
- Sender Email: ${email.fromEmail}
- Recipient Email: ${email.toEmail || "studio.orders@newdigitalphotos.com"}
- Subject: ${email.subject || "(No Subject)"}
- Body Text: ${email.bodyPlain || (email.bodyHtml ? email.bodyHtml.replace(/<[^>]+>/g, " ") : "(No body)")}
- Attachment Filenames: ${attachmentNames.length > 0 ? attachmentNames.join(", ") : "None"}

Please return JSON with:
1. "category": One of "CUSTOMER_ORDER", "BUSINESS", "NEWSLETTER", "SPAM", "UNKNOWN"
2. "confidence": A float value between 0.0 and 1.0 indicating confidence score.
3. "reason": A clear, concise 1-sentence reason explaining why this category was assigned.
`;

        const response = await this.ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description: "One of CUSTOMER_ORDER, BUSINESS, NEWSLETTER, SPAM, UNKNOWN"
                },
                confidence: {
                  type: Type.NUMBER,
                  description: "Confidence value between 0.0 and 1.0"
                },
                reason: {
                  type: Type.STRING,
                  description: "Explanation for classification decision"
                }
              },
              required: ["category", "confidence", "reason"]
            }
          }
        });

        if (response && response.text) {
          const parsed = JSON.parse(response.text.trim());
          const rawCat = (parsed.category || "UNKNOWN").toUpperCase();
          const validCategories: EmailCategory[] = ["CUSTOMER_ORDER", "BUSINESS", "NEWSLETTER", "SPAM", "UNKNOWN"];
          const category: EmailCategory = validCategories.includes(rawCat as any) ? (rawCat as EmailCategory) : "UNKNOWN";
          const confidence = typeof parsed.confidence === "number" ? Math.max(0, Math.min(1, parsed.confidence)) : 0.85;
          const reason = parsed.reason || `Gemini AI categorized email as ${category}.`;

          return { category, confidence, reason };
        }
      } catch (err: any) {
        console.warn("Gemini AI classification request error, falling back to heuristics:", err.message || err);
      }
    }

    // Fallback: Rule-Based Heuristic Classifier
    return this.fallbackHeuristicClassify(email, attachmentNames);
  }

  /**
   * Rule-based heuristic classifier fallback when AI API is unavailable
   */
  private fallbackHeuristicClassify(email: EmailData, attachmentNames: string[]): ClassificationResult {
    const from = (email.fromEmail || "").toLowerCase();
    const fromName = (email.fromName || "").toLowerCase();
    const subject = (email.subject || "").toLowerCase();
    const body = (email.bodyPlain || "").toLowerCase();
    const attachments = attachmentNames.join(" ").toLowerCase();
    const fullText = `${from} ${fromName} ${subject} ${body} ${attachments}`;

    // 1. Business Service Domains / Vendors
    const businessDomains = [
      "google.com", "openai.com", "cloudinary.com", "github.com", "vercel.com", 
      "railway.app", "supabase.io", "supabase.com", "stripe.com", "razorpay.com", 
      "aws.amazon.com", "microsoft.com", "bank", "hdfc", "icici", "sbi", "otp"
    ];
    if (businessDomains.some(domain => from.includes(domain) || fullText.includes(domain))) {
      return {
        category: "BUSINESS",
        confidence: 0.88,
        reason: "Matched automated vendor service/platform origin."
      };
    }

    // 2. Customer Order Keywords
    const orderKeywords = [
      "passport", "photo", "print", "frame", "restoration", "edit", "teak", 
      "enquiry", "price", "cost", "urgent", "album", "canvas", "size", "copies", "studio"
    ];
    if (orderKeywords.some(kw => fullText.includes(kw)) || attachmentNames.length > 0) {
      return {
        category: "CUSTOMER_ORDER",
        confidence: 0.82,
        reason: "Email contains photo printing, passport photo, framing enquiry or media attachments."
      };
    }

    // 3. Newsletters / Marketing
    const newsletterKeywords = ["unsubscribe", "newsletter", "promotion", "special offer", "discount", "marketing", "digest"];
    if (newsletterKeywords.some(kw => fullText.includes(kw))) {
      return {
        category: "NEWSLETTER",
        confidence: 0.78,
        reason: "Detected bulk marketing phrases and unsubscribe links."
      };
    }

    // 4. Spam
    const spamKeywords = ["viagra", "crypto", "lottery", "winner", "claim prize", "casino", "wire transfer"];
    if (spamKeywords.some(kw => fullText.includes(kw))) {
      return {
        category: "SPAM",
        confidence: 0.85,
        reason: "Flagged suspicious or spam-like marketing keywords."
      };
    }

    return {
      category: "UNKNOWN",
      confidence: 0.50,
      reason: "Could not definitively classify email using rule heuristics."
    };
  }
}
