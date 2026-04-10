import { useAppContext } from "@/context/AppContext";
import { translations } from "@/config/language";

export default function useLanguage() {
  const { language } = useAppContext();

  const selected = translations[language] || {};

  // 🔥 MERGE WITH ENGLISH (KEY FIX)
  return {
    ...translations.en,  // fallback base
    ...selected,         // override with selected language
  };
}