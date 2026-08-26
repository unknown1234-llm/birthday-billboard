"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface Slot {
  id: string;
  startTime: string;
  endTime: string;
  priceInINR: number;
  status: "AVAILABLE" | "RESERVED" | "PAID";
}

function formatSlotTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function BookingPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [personName, setPersonName] = useState("");
  const [headline, setHeadline] = useState("Happy Birthday to");
  const [quote, setQuote] = useState("");
  const [senderName, setSenderName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    async function fetchSlots() {
      try {
        const res = await fetch("/api/slots");
        if (res.ok) {
          const data = await res.json();
          setSlots(data);
        }
      } catch (err) {
        console.error("Failed to fetch slots", err);
      } finally {
        setLoadingSlots(false);
      }
    }
    fetchSlots();
  }, []);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!selectedSlotId) return setErrorMessage("Please select a time slot.");
    if (!personName.trim()) return setErrorMessage("Please enter your friend's name.");
    if (!imageUrl.trim()) return setErrorMessage("Please provide an image URL.");

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: selectedSlotId, personName, headline, quote, senderName, imageUrl }),
      });

      const orderData = await res.json();
      if (!res.ok) throw new Error(orderData.error || "Failed to create order");

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Digital Birthday Billboard",
        description: `Billboard Slot Payment for ${personName}`,
        order_id: orderData.orderId,
        handler: function () {
          window.location.href = "/?status=success";
        },
        prefill: { name: senderName || "Friend" },
        theme: { color: "#ec4899" },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.open();
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-pink-500 selection:text-white pb-20">
      <header className="w-full p-6 border-b border-white/10 bg-slate-900/50 backdrop-blur-md flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold text-pink-400 hover:text-pink-300 transition-colors">
          ← Back to Live Billboard
        </Link>
        <h1 className="text-xl font-black uppercase bg-gradient-to-r from-pink-500 to-amber-300 bg-clip-text text-transparent">
          Put Your Friend Up
        </h1>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <form onSubmit={handlePayment} className="space-y-8">
          <section className="bg-slate-900/80 border border-white/10 p-6 rounded-2xl shadow-xl">
            <h2 className="text-lg font-bold text-amber-300 mb-2">1. Select an Hourly Slot</h2>
            <p className="text-xs text-slate-400 mb-4">Choose a time for your message to go live today.</p>

            {loadingSlots ? (
              <div className="text-center py-6 text-slate-400 animate-pulse">Loading available slots...</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {slots.map((slot) => {
                  const isPaid = slot.status === "PAID";
                  const isSelected = selectedSlotId === slot.id;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={isPaid}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-between ${
                        isPaid
                          ? "bg-slate-950 border-white/5 opacity-40 cursor-not-allowed"
                          : isSelected
                          ? "bg-pink-600/20 border-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.3)] scale-[1.02]"
                          : "bg-slate-800/60 border-white/10 hover:border-pink-500/50 text-slate-300"
                      }`}
                    >
                      <span className="text-xs font-semibold">{formatSlotTime(slot.startTime)} - {formatSlotTime(slot.endTime)}</span>
                      <span className={`text-xs font-bold mt-1 ${isPaid ? "text-red-400" : "text-green-400"}`}>
                        {isPaid ? "Booked" : `₹${slot.priceInINR}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-slate-900/80 border border-white/10 p-6 rounded-2xl shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-amber-300">2. Customize the Billboard</h2>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Friend's Name *</label>
              <input type="text" required placeholder="e.g. Kamlesh" value={personName} onChange={(e) => setPersonName(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Headline</label>
              <input type="text" placeholder="Happy Birthday to" value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Funny Quote / Roast</label>
              <textarea rows={3} placeholder="e.g. Officially old now!" value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Photo Image URL *</label>
              <input type="url" required placeholder="https://example.com/photo.jpg" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">Your Name (Wished By)</label>
              <input type="text" placeholder="e.g. Mukesh" value={senderName} onChange={(e) => setSenderName(e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500" />
            </div>
          </section>

          {personName && imageUrl && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-pink-500/40 p-6 rounded-2xl text-center">
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Live Preview Card</p>
              <h3 className="text-2xl font-black text-amber-300">{headline} {personName}!</h3>
              <div className="relative w-40 h-40 mx-auto my-4 rounded-xl overflow-hidden border-2 border-amber-400">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
              {quote && <blockquote className="italic text-sm text-slate-300">“{quote}”</blockquote>}
              <p className="text-xs text-pink-400 font-bold mt-2">Wished by {senderName || "Anonymous"}</p>
            </motion.div>
          )}

          {errorMessage && <div className="bg-red-500/10 border border-red-500 text-red-400 p-4 rounded-xl text-sm text-center">{errorMessage}</div>}

          <button type="submit" disabled={isSubmitting || !selectedSlotId} className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-black text-lg rounded-xl shadow-lg shadow-pink-500/25 disabled:opacity-50 transition-all">
            {isSubmitting ? "Processing Order..." : selectedSlot ? `Pay ₹${selectedSlot.priceInINR} & Lock Slot` : "Select a Slot to Continue"}
          </button>
        </form>
      </main>
    </div>
  );
}
