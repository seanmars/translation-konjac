export interface TranslateRequest {
  text: string;
  /** Language code of the result, for example "zh-TW". */
  targetLanguage: string;
}

export interface TranslateResult {
  text: string;
  /** Language code that the service detected for the input text. */
  detectedSourceLanguage?: string;
}

/** The contract that every translation service must implement. */
export interface Translator {
  translate(request: TranslateRequest): Promise<TranslateResult>;
}
