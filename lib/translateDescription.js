import DescriptionTranslations from "./translations/descriptions.js";

// Helper function to translate descriptions based on current language
// For client components, use with useLanguage hook
export function translateDescription(description, language = "km") {
  if (language === "km" && description) {
    // Try exact match first
    if (DescriptionTranslations[description]) {
      return DescriptionTranslations[description];
    }
    // Try trimmed version for entries with extra whitespace
    const trimmedDescription = description.trim();
    if (DescriptionTranslations[trimmedDescription]) {
      return DescriptionTranslations[trimmedDescription];
    }
  }
  
  return description;
}