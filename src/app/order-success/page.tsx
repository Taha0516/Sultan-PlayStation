"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/context/LanguageContext";

export default function OrderSuccessPage() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="text-center space-y-6"
      >
        <div className="flex justify-center">
          <div className="bg-green-500/20 p-6 rounded-full">
            <CheckCircle className="w-16 h-16 text-green-500" />
          </div>
        </div>
        
        <h1 className="text-3xl font-black">{t("orderSuccess")}</h1>
        
        <p className="text-gray-400 max-w-md">
          {t("orderSuccessMsg")}
        </p>

        <Button
          onClick={() => router.push("/menu")}
          className="h-14 px-8 bg-[#ff6b00] hover:bg-[#ff8000] text-white rounded-xl font-bold text-lg flex items-center gap-2 mx-auto"
        >
          <Home className="w-5 h-5 mx-2" />
          {t("returnToMenu")}
        </Button>
      </motion.div>
    </div>
  );
}
