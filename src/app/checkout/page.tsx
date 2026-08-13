"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus,
  ArrowLeft,
  CheckCircle,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  imageUrl?: string;
}

interface Cafeteria {
  _id: string;
  name: string;
  paymentQRUrl?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cartItems, setCartItems] = useState<{ [key: string]: MenuItem }>({});
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const [cafeteria, setCafeteria] = useState<Cafeteria | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");

  useEffect(() => {
    const loadCart = async () => {
      try {
        const cartData = localStorage.getItem("cart");
        if (cartData) {
          const cart = JSON.parse(cartData);
          setQuantities(cart);
          
          // Fetch menu items to get details
          const res = await fetch("/api/menu");
          if (res.ok) {
            const data = await res.json();
            setCafeteria(data.cafeteria);
            
            const itemsMap: { [key: string]: MenuItem } = {};
            Object.keys(cart).forEach(itemId => {
              const item = data.menuItems.find((i: MenuItem) => i._id === itemId);
              if (item) {
                itemsMap[itemId] = item;
              }
            });
            setCartItems(itemsMap);
          }
        }
      } catch (error) {
        console.error("Failed to load cart:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const updateQuantity = (itemId: string, delta: number) => {
    setQuantities(prev => {
      const newQuantities = { ...prev };
      newQuantities[itemId] = Math.max(0, newQuantities[itemId] + delta);
      if (newQuantities[itemId] === 0) {
        delete newQuantities[itemId];
      }
      localStorage.setItem("cart", JSON.stringify(newQuantities));
      return newQuantities;
    });
  };

  const removeItem = (itemId: string) => {
    setQuantities(prev => {
      const newQuantities = { ...prev };
      delete newQuantities[itemId];
      localStorage.setItem("cart", JSON.stringify(newQuantities));
      return newQuantities;
    });
  };

  const cartItemsList = Object.entries(quantities);
  const totalAmount = cartItemsList.reduce((sum, [itemId, qty]) => {
    const item = cartItems[itemId];
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const handleSubmitOrder = async () => {
    if (!customerName.trim() || cartItemsList.length === 0) return;

    setSubmitting(true);
    try {
      const items = cartItemsList.map(([itemId, qty]) => ({
        menuItemId: itemId,
        name: cartItems[itemId].name,
        quantity: qty,
        price: cartItems[itemId].price
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          tableNumber,
          items,
          totalAmount
        })
      });

      if (res.ok) {
        localStorage.removeItem("cart");
        router.push("/order-success");
      }
    } catch (error) {
      console.error("Failed to submit order:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d]">
        <Loader2 className="w-8 h-8 animate-spin text-[#ff6b00]" />
      </div>
    );
  }

  if (cartItemsList.length === 0) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] text-white flex flex-col items-center justify-center p-6">
        <ShoppingCart className="w-16 h-16 text-gray-700 mb-4" />
        <h2 className="text-2xl font-bold mb-2">{t("cartEmpty")}</h2>
        <Button onClick={() => router.push("/menu")} className="mt-4">
          {t("browseMenu")}
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-4 pb-32">
      {/* Header */}
      <header className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className={`w-6 h-6 ${t("menu") === "القائمة" ? "rotate-180" : ""}`} />
        </Button>
        <h1 className="text-xl font-bold">{t("checkout")}</h1>
      </header>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Customer Info */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-6 space-y-4">
            <h2 className="font-bold text-lg">{t("yourDetails")}</h2>
            <input
              type="text"
              placeholder={t("yourName")}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#ff6b00]/50"
            />
            <input
              type="text"
              placeholder={t("tableNumber")}
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#ff6b00]/50"
            />
          </CardContent>
        </Card>

        {/* Cart Items */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-6 space-y-4">
            <h2 className="font-bold text-lg">{t("orderItems")}</h2>
            {cartItemsList.map(([itemId, qty]) => {
              const item = cartItems[itemId];
              if (!item) return null;
              return (
                <div key={itemId} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-800">
                    {item.imageUrl && (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="text-[#ff6b00] font-bold">EGP {item.price}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(itemId, -1)}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-bold">{qty}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(itemId, 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-400"
                    onClick={() => removeItem(itemId)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Payment QR */}
        {cafeteria?.paymentQRUrl && (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-6 text-center">
              <h2 className="font-bold text-lg mb-4">{t("scanToPay")}</h2>
              <img src={cafeteria.paymentQRUrl} alt="Payment QR" className="mx-auto max-w-[200px]" />
            </CardContent>
          </Card>
        )}

        {/* Total & Submit */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center text-xl font-bold">
              <span>{t("total")}</span>
              <span className="text-[#ff6b00]">EGP {totalAmount}</span>
            </div>
            <Button
              className="w-full h-14 bg-[#ff6b00] hover:bg-[#ff8000] text-white rounded-xl font-bold text-lg"
              onClick={handleSubmitOrder}
              disabled={submitting || !customerName.trim()}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mx-2" />
                  {t("processing")}
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 mx-2" />
                  {t("placeOrder")}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
