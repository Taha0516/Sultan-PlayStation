"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  ShoppingCart, 
  ChevronRight, 
  Loader2,
  Plus,
  Minus,
  CupSoda,
  Pizza
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ItemDetailsModal } from "@/components/ItemDetailsModal";
import { useLanguage } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
}

interface Cafeteria {
  _id: string;
  name: string;
  paymentQRUrl?: string;
  timeSlots: string[];
  isActive: boolean;
}

export default function MenuPage() {
  const router = useRouter();
  const { t } = useLanguage();

  const [cafeteria, setCafeteria] = useState<Cafeteria | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch("/api/menu");
        if (res.ok) {
          const data = await res.json();
          setCafeteria(data.cafeteria);
          setMenuItems(data.menuItems);
          
          const uniqueCategories = ["All", ...Array.from(new Set(data.menuItems.map((item: MenuItem) => item.category))) as string[]];
          setCategories(uniqueCategories);
        }
      } catch (error) {
        console.error("Failed to fetch menu:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (id: string) => {
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[id] > 1) {
        newCart[id] -= 1;
      } else {
        delete newCart[id];
      }
      return newCart;
    });
  };

  const getItemQuantity = (id: string) => cart[id] || 0;
  const cartCount = Object.values(cart).reduce((acc, curr) => acc + curr, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20 px-4 pt-4">
        <header className="flex items-center justify-between mb-8 opacity-20">
          <div className="h-8 bg-white/10 rounded-xl w-32" />
          <div className="h-10 bg-white/10 rounded-full w-10" />
        </header>
        <div className="space-y-6">
          <div className="h-10 bg-white/10 rounded-2xl w-3/4" />
          <div className="h-12 bg-white/10 rounded-2xl w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <header className="p-4 sm:px-6 md:px-8 border-b border-white/5 flex items-center justify-between bg-background sticky top-0 z-[60]">
        <div className="flex items-center gap-3">
          <CupSoda className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">
            {cafeteria?.name || t("menu")}
          </h1>
        </div>
        <LanguageSwitcher />
      </header>

      <ItemDetailsModal
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        cartCount={selectedItem ? getItemQuantity(selectedItem._id) : 0}
        onAdd={() => selectedItem && addToCart(selectedItem._id)}
        onRemove={() => selectedItem && removeFromCart(selectedItem._id)}
        isClosed={!cafeteria?.isActive}
      />

      <main className="px-4 sm:px-6 md:px-8 pt-6">
        {/* Hero Section */}
        <div className="mb-8">
          <h2 className="text-4xl font-black tracking-tighter mb-2">
            {cafeteria?.name || t("menu")}
          </h2>
          <p className="text-gray-500 font-medium">{t("deliciousMeals")}</p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder={t("searchForDishes")} 
            className="ps-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Bar */}
        <div className="sticky top-[72px] z-50 -mx-4 px-4 bg-background border-b border-white/5 py-4 mb-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={activeCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full whitespace-nowrap px-6 transition-all ${
                  activeCategory === cat ? "shadow-lg shadow-primary/20" : "text-gray-500 border-white/10"
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Closed Banner */}
        {!cafeteria?.isActive && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <p className="text-sm font-black uppercase tracking-widest">{t("cafeteriaClosed")}</p>
          </div>
        )}

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className={`group relative bg-card border border-white/5 rounded-2xl overflow-hidden hover:border-primary/30 transition-colors flex h-32 cursor-pointer ${
                !item.isAvailable || !cafeteria?.isActive ? "grayscale opacity-60" : ""
              }`}
              onClick={() => cafeteria?.isActive && setSelectedItem(item)}
            >
              {/* Image */}
              <div className="w-28 sm:w-32 h-full relative shrink-0 overflow-hidden">
                <img 
                  src={item.imageUrl || "/placeholder.png"} 
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {!item.isAvailable && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="bg-red-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">{t("soldOut")}</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 p-4 flex flex-col justify-between min-w-0 bg-[#0a0a0a]">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-base text-white leading-tight truncate">{item.name}</h3>
                  <p className="text-gray-500 text-[10px] line-clamp-2 leading-tight">{item.description}</p>
                </div>
                
                <div className="flex items-center justify-between mt-auto">
                  <p className="text-lg font-black text-primary">EGP {item.price}</p>
                  
                  <div onClick={(e) => e.stopPropagation()}>
                    {getItemQuantity(item._id) > 0 ? (
                      <div className="flex items-center gap-2 bg-primary/10 rounded-xl p-0.5 border border-primary/20">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item._id)}
                          className="h-7 w-7 text-primary hover:bg-primary/20 rounded-lg"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="font-black text-primary text-xs w-4 text-center">{getItemQuantity(item._id)}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => addToCart(item._id)}
                          className="h-7 w-7 text-primary hover:bg-primary/20 rounded-lg"
                          disabled={!item.isAvailable}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        className="h-8 px-3 rounded-xl font-black uppercase text-[10px] tracking-wider gap-1.5 shadow-lg shadow-primary/10"
                        onClick={() => addToCart(item._id)}
                        disabled={!item.isAvailable || !cafeteria?.isActive}
                      >
                        <Plus className="w-3 h-3" />
                        {t("add")}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="py-20 text-center text-gray-700">
            <Pizza className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <p className="text-xl font-bold italic opacity-20">{t("noItemsFound")}</p>
          </div>
        )}
      </main>

      {/* Cart Summary Button */}
      <AnimatePresence>
        {cartCount > 0 && cafeteria?.isActive && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 left-0 right-0 px-4 flex justify-center z-50"
          >
            <Button 
              className="w-full max-w-md h-14 rounded-2xl shadow-2xl shadow-primary/40 flex justify-between items-center px-6 bg-primary text-white text-lg font-bold"
              onClick={() => {
                localStorage.setItem("cart", JSON.stringify(cart));
                router.push("/checkout");
              }}
            >
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5" />
                <span>{t("viewCart")}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/60 text-sm font-normal">({cartCount} {t("items")})</span>
                <ChevronRight className={`w-6 h-6 ${t("menu") === "القائمة" ? "rotate-180" : ""}`} />
              </div>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instagram Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <a 
          href="https://www.instagram.com/sultan_11103?igsh=MWhjN2NjenBzcjZsMQ%3D%3D&utm_source=qr" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 transition-all border border-purple-500/20 backdrop-blur-sm"
        >
          <span className="text-2xl">📸</span>
          <span className="text-sm font-bold text-purple-400">Instagram</span>
        </a>
      </div>
    </div>
  );
}
