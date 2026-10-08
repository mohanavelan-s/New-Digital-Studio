import { GoogleGenAI, Type } from "@google/genai";
import { 
  EmailData, 
  ExtractionResult, 
  ExtractedOrderInfo, 
  SUPPORTED_SERVICES,
  SupportedService 
} from "../types";

export class OrderExtractionService {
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
        console.warn("Failed initializing GoogleGenAI in OrderExtractionService:", err);
        this.ai = null;
      }
    }
  }

  /**
   * Extract customer and order information from an email.
   * STRICT CONDITION: Runs ONLY when email category is CUSTOMER_ORDER.
   */
  public async extractOrderInfo(email: EmailData): Promise<ExtractionResult> {
    // Enforcement check
    if (email.category !== "CUSTOMER_ORDER") {
      throw new Error(`Order extraction is restricted to emails with category 'CUSTOMER_ORDER'. Current category: '${email.category}'`);
    }

    if (!this.ai) {
      this.initGemini();
    }

    const attachmentNames = (email.attachments || []).map(a => a.filename || a.originalFileName).filter(Boolean);
    const numAttachments = email.attachments ? email.attachments.length : email.attachmentCount || 0;

    if (this.ai) {
      try {
        const promptText = `
You are an expert AI order extraction system for "New Digital Photos & Studio".
Analyze the following incoming email from a customer and extract structured customer and order information.

Supported Studio Services list:
${SUPPORTED_SERVICES.map(s => `- ${s}`).join("\n")}

EMAIL TO EXTRACT INFORMATION FROM:
- From Name: ${email.fromName || "Not provided"}
- From Email: ${email.fromEmail}
- Subject: ${email.subject || "(No Subject)"}
- Body Text: ${email.bodyPlain || (email.bodyHtml ? email.bodyHtml.replace(/<[^>]+>/g, " ") : "(No body text)")}
- Attachment Count: ${numAttachments}
- Attachment Filenames: ${attachmentNames.length > 0 ? attachmentNames.join(", ") : "None"}

Please extract the following fields carefully into JSON:
1. customerName: Name of customer (if not mentioned in body, use sender name)
2. customerPhone: Phone number / Mobile number mentioned in body or signature. If none, leave blank or null.
3. customerEmail: Email address of customer (use sender email ${email.fromEmail} if not specified otherwise)
4. requestedService: Exact or closest service from Supported Studio Services list above. If unclear, use "Other".
5. requestedQuantity: Number of prints, frames, or copies requested (default to 1 if unspecified)
6. pickupDeliveryPreference: "Pickup at studio", "Home Delivery", or "Not Specified"
7. preferredDate: Mentioned date for pick up/delivery/completion or "Not Specified"
8. preferredTime: Mentioned time slot or "Not Specified"
9. attachmentCount: Number of attachments (e.g., ${numAttachments})
10. specialInstructions: Any special instructions, dimensions (e.g. 12x18 inch, matte finish, urgent), frame choices, or notes.
11. customerQuestions: Any questions asked by the customer regarding price, timing, location, or process.
12. confidence: Float value from 0.0 to 1.0 indicating AI confidence in extracted fields.
`;

        const response = await this.ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: promptText,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                customerName: { type: Type.STRING, description: "Extracted customer name" },
                customerPhone: { type: Type.STRING, description: "Extracted phone number" },
                customerEmail: { type: Type.STRING, description: "Extracted customer email address" },
                requestedService: { 
                  type: Type.STRING, 
                  description: "Selected service from supported list" 
                },
                requestedQuantity: { type: Type.NUMBER, description: "Quantity requested" },
                pickupDeliveryPreference: { type: Type.STRING, description: "Pickup or Delivery preference" },
                preferredDate: { type: Type.STRING, description: "Requested completion or pickup date" },
                preferredTime: { type: Type.STRING, description: "Requested time" },
                attachmentCount: { type: Type.NUMBER, description: "Number of attached files" },
                specialInstructions: { type: Type.STRING, description: "Special instructions or notes" },
                customerQuestions: { type: Type.STRING, description: "Questions asked by customer" },
                confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" }
              },
              required: ["requestedService", "requestedQuantity", "confidence"]
            }
          }
        });

        if (response && response.text) {
          const rawText = response.text.trim();
          const parsed = JSON.parse(rawText);

          // Normalize service name against supported list
          let serviceName = (parsed.requestedService || "").trim();
          const matchedService = SUPPORTED_SERVICES.find(
            s => s.toLowerCase() === serviceName.toLowerCase()
          );
          if (matchedService) {
            serviceName = matchedService;
          } else if (!serviceName) {
            serviceName = "Other";
          }

          const confidenceVal = typeof parsed.confidence === "number" 
            ? Math.max(0, Math.min(1, parsed.confidence)) 
            : 0.85;

          const extractedInfo: ExtractedOrderInfo = {
            customerName: parsed.customerName || email.fromName || email.fromEmail.split("@")[0],
            customerPhone: parsed.customerPhone || "",
            customerEmail: parsed.customerEmail || email.fromEmail,
            requestedService: serviceName,
            requestedQuantity: typeof parsed.requestedQuantity === "number" && parsed.requestedQuantity > 0 ? parsed.requestedQuantity : 1,
            pickupDeliveryPreference: parsed.pickupDeliveryPreference || "Not Specified",
            preferredDate: parsed.preferredDate || "Not Specified",
            preferredTime: parsed.preferredTime || "Not Specified",
            attachmentCount: typeof parsed.attachmentCount === "number" ? parsed.attachmentCount : numAttachments,
            specialInstructions: parsed.specialInstructions || "",
            customerQuestions: parsed.customerQuestions || ""
          };

          return {
            extractedInfo,
            confidence: confidenceVal,
            rawAiResponse: rawText,
            extractionTimestamp: new Date().toISOString()
          };
        }
      } catch (err) {
        console.warn("Gemini order extraction failed, executing heuristic fallback:", err);
      }
    }

    // Heuristic fallback rule engine if Gemini API call fails or key absent
    return this.fallbackHeuristicExtraction(email);
  }

  /**
   * Rule-based fallback extraction when AI is offline
   */
  private fallbackHeuristicExtraction(email: EmailData): ExtractionResult {
    const text = `${email.subject || ""} ${email.bodyPlain || ""} ${email.bodyHtml || ""}`.toLowerCase();
    
    // Extracted phone regex
    const phoneMatch = text.match(/(?:\+91[\s-]?)?[6-9]\d{9}/);
    const extractedPhone = phoneMatch ? phoneMatch[0] : "";

    // Service matching keyword rules
    let matchedService: SupportedService = "Other";
    if (text.includes("passport")) matchedService = "Passport Photo";
    else if (text.includes("visa")) matchedService = "Visa Photo";
    else if (text.includes("frame") || text.includes("framing")) matchedService = "Photo Frame";
    else if (text.includes("lamination") || text.includes("laminate")) matchedService = "Photo Lamination";
    else if (text.includes("restore") || text.includes("repair") || text.includes("old photo")) matchedService = "Photo Restoration";
    else if (text.includes("scan") || text.includes("scanning")) matchedService = "Photo Scan";
    else if (text.includes("colour print") || text.includes("color print")) matchedService = "Colour Print";
    else if (text.includes("black and white") || text.includes("b&w")) matchedService = "Black & White Print";
    else if (text.includes("xerox") || text.includes("photocopy")) matchedService = "Xerox";
    else if (text.includes("pan card") || text.includes("pan service")) matchedService = "PAN Services";
    else if (text.includes("aadhaar") || text.includes("aadhar")) matchedService = "Aadhaar Services";
    else if (text.includes("lic")) matchedService = "LIC Services";
    else if (text.includes("policybazaar") || text.includes("policy bazaar")) matchedService = "PolicyBazaar";
    else if (text.includes("document")) matchedService = "Document Print";
    else if (text.includes("print") || text.includes("photo")) matchedService = "Photo Printing";

    // Quantity matching
    const qtyMatch = text.match(/(\d+)\s*(copies|prints|photos|sets|nos|items)/i);
    const qty = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;

    // Delivery vs pickup
    let preference = "Not Specified";
    if (text.includes("deliver") || text.includes("courier") || text.includes("post")) preference = "Home Delivery";
    else if (text.includes("pickup") || text.includes("counter") || text.includes("store")) preference = "Pickup at studio";

    // Questions check
    let questions = "";
    if (text.includes("?") || text.includes("how much") || text.includes("cost") || text.includes("when can")) {
      questions = email.subject?.includes("?") ? email.subject : "Customer inquired about service details or pricing in message body.";
    }

    const extractedInfo: ExtractedOrderInfo = {
      customerName: email.fromName || email.fromEmail.split("@")[0],
      customerPhone: extractedPhone,
      customerEmail: email.fromEmail,
      requestedService: matchedService,
      requestedQuantity: qty,
      pickupDeliveryPreference: preference,
      preferredDate: "Not Specified",
      preferredTime: "Not Specified",
      attachmentCount: email.attachments ? email.attachments.length : email.attachmentCount || 0,
      specialInstructions: email.subject || "",
      customerQuestions: questions
    };

    return {
      extractedInfo,
      confidence: 0.72,
      rawAiResponse: JSON.stringify({ note: "Heuristic rule-based fallback extraction", extractedInfo }),
      extractionTimestamp: new Date().toISOString()
    };
  }
}
