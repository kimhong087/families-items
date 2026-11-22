"use client";

import { LanguageProvider } from "../lib/language-context";

export default function ClientLayout({ children }) {
  return (
    <LanguageProvider>
      {children}
    </LanguageProvider>
  );
}