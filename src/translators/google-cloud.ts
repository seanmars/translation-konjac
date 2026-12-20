import { TranslateRequest, TranslateResult, Translator } from "./types";

const ENDPOINT = "https://translation.googleapis.com/language/translate/v2";

interface GoogleResponse {
  data?: {
    translations?: { translatedText: string; detectedSourceLanguage?: string }[];
  };
  error?: { message?: string };
}

export function createGoogleCloudTranslator(apiKey: string | undefined): Translator {
  return {
    async translate({ text, targetLanguage }: TranslateRequest): Promise<TranslateResult> {
      if (!apiKey) {
        throw new Error("Google API key is missing. Set it in the extension preferences.");
      }

      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey },
        // format "text" stops the API from HTML-escaping the result.
        body: JSON.stringify({ q: text, target: targetLanguage, format: "text" }),
      });

      const body = (await response.json().catch(() => ({}))) as GoogleResponse;
      if (!response.ok) {
        throw new Error(body.error?.message ?? `Google Translation API returned HTTP ${response.status}`);
      }

      const translation = body.data?.translations?.[0];
      if (!translation) {
        throw new Error("Google Translation API returned no translation.");
      }

      return { text: translation.translatedText, detectedSourceLanguage: translation.detectedSourceLanguage };
    },
  };
}
