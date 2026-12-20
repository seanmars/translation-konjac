import { createGoogleCloudTranslator } from "./google-cloud";
import { createGoogleWebTranslator } from "./google-web";
import { Translator } from "./types";

export type { TranslateRequest, TranslateResult, Translator } from "./types";

/**
 * One entry for each "provider" option in package.json.
 * To add a service: add the option to package.json, implement Translator, then add the entry here.
 */
const factories: Record<Preferences["provider"], (preferences: Preferences) => Translator> = {
  "google-web": () => createGoogleWebTranslator(),
  "google-cloud": (preferences) => createGoogleCloudTranslator(preferences.googleApiKey),
};

export function getTranslator(preferences: Preferences): Translator {
  return factories[preferences.provider](preferences);
}
