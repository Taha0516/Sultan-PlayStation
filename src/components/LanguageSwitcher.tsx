"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/context/LanguageContext";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-white/5 p-1 rounded-lg border border-white/10">
      <Button
        variant="ghost"
        size="sm"
        className={`px-3 py-1 h-7 text-xs font-bold rounded-md transition-all ${
          language === "ar" ? "bg-primary text-white shadow-md" : "text-gray-400 hover:text-white"
        }`}
        onClick={() => setLanguage("ar")}
      >
        عربي
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={`px-3 py-1 h-7 text-xs font-bold rounded-md transition-all ${
          language === "en" ? "bg-primary text-white shadow-md" : "text-gray-400 hover:text-white"
        }`}
        onClick={() => setLanguage("en")}
      >
        EN
      </Button>
    </div>
  );
}
