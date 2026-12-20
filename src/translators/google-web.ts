import { TranslateRequest, TranslateResult, Translator } from "./types";

// Unofficial endpoint that the Google Translate web clients use. It needs no API key.
const ENDPOINT = "https://translate.googleapis.com/translate_a/single";

/** Response shape: [[[translatedSegment, originalSegment, ...], ...], null, detectedSourceLanguage, ...] */
type GoogleWebResponse = [segments: [translated: string | null, ...unknown[]][] | null, unknown, string?];

export function createGoogleWebTranslator(): Translator {
  return {
    async translate({ text, targetLanguage }: TranslateRequest): Promise<TranslateResult> {
      const query = new URLSearchParams({ client: "gtx", sl: "auto", tl: targetLanguage, dt: "t" });

      // POST keeps long text out of the URL.
      const response = await fetch(`${ENDPOINT}?${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ q: text }),
      });

      if (!response.ok) {
        throw new Error(`Google Translate returned HTTP ${response.status}`);
      }

      const [segments, , detectedSourceLanguage] = (await response.json()) as GoogleWebResponse;
      const translatedText = (segments ?? []).map(([translated]) => translated ?? "").join("");
      if (!translatedText) {
        throw new Error("Google Translate returned no translation.");
      }

      return { text: translatedText, detectedSourceLanguage };
    },
  };
}
