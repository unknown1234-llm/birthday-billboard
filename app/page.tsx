"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

interface ActiveSlot {
  personName: string;
  headline: string;
  quote: string;
  senderName: string;
  imageUrl: string;
}

const FLOATING_EMOJIS = ["🎂", "🎁", "🧁", "🥳", "🎈", "🎉", "👑", "✨"];

const MEME_STICKERS = [
  { id: 1, src: "https://media.giphy.com/media/l3q2K5jinAlChoCLS/giphy.gif", alt: "Surprised", top: "10%", left: "5%" },
  { id: 2, src: "https://media.giphy.com/media/GeimqsH0TLDt4tScGw/giphy.gif", alt: "Vibing Cat", top: "65%", left: "4%" },
  { id: 3, src: "https://media.giphy.com/media/juLht8DiqAZVK/giphy.gif", alt: "Dance", top: "15%", right: "6%" },
  { id: 4, src: "https://media.giphy.com/media/icUEIrjnUuFCWDxFpU/giphy.gif", alt: "Celebration", top: "70%", right: "5%" },
];

export default function BillboardHomePage() {
  const [activeBillboard, setActiveBillboard] = useState<ActiveSlot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveSlot = async () => {
      try {
        const res = await fetch("/api/billboard/active");
        if (res.ok) {
          const data = await res.json();
          setActiveBillboard(data);
        }
      } catch (err) {
        console.error("Failed to fetch active billboard", err);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveSlot();
    const interval = setInterval(fetchActiveSlot, 30000);
    return () => clearInterval(interval);
  }, []);

  const displayData: ActiveSlot = activeBillboard || {
    personName: "Kamlesh",
    headline: "Happy Birthday to the biggest legend",
    quote: "Kamlesh is officially old now. Please handle with extreme care!",
    senderName: "Mukesh & the Gang",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white overflow-hidden flex flex-col justify-between selection:bg-pink-500 selection:text-white">
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {FLOATING_EMOJIS.map((emoji, index) => (
          <motion.span
            key={index}
            className="absolute text-4xl opacity-30 select-none"
            initial={{ x: `${(index * 12) % 90}vw`, y: "110vh", rotate: 0 }}
            animate={{ y: "-10vh", rotate: 360 }}
            transition={{ duration: 12 + (index % 5) * 2, repeat: Infinity, ease: "linear", delay: index * 1.5 }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>

      {MEME_STICKERS.map((meme) => (
        <motion.div
          key={meme.id}
          className="hidden md:block absolute z-20 w-28 h-28 lg:w-36 lg:h-36 rounded-2xl overflow-hidden shadow-2xl border-2 border-pink-500/40 bg-black/40 backdrop-blur-sm pointer-events-none"
          style={{ top: meme.top, left: meme.left, right: meme.right }}
          animate={{ y: [0, -15, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <img src={meme.src} alt={meme.alt} className="w-full h-full object-cover" />
        </motion.div>
      ))}

      <header className="relative z-10 w-full p-6 text-center border-b border-white/10 bg-slate-900/50 backdrop-blur-md">
        <h1 className="text-2xl font-black tracking-wider uppercase bg-gradient-to-r from-pink-500 via-purple-400 to-amber-300 bg-clip-text text-transparent">
          🎉 Digital Birthday Billboard 🎉
        </h1>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 flex-1 flex flex-col justify-center items-center">
        {loading ? (
          <div className="animate-pulse text-pink-400 text-lg">Loading live billboard...</div>
        ) : (
          <motion.article 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full bg-slate-900/90 border border-pink-500/30 rounded-3xl p-6 md:p-10 shadow-[0_0_60px_rgba(236,72,153,0.25)] text-center relative"
          >
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-full shadow-lg flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              Live Right Now
            </div>

            <h2 className="text-3xl md:text-5xl font-black text-amber-300 mb-6 drop-shadow-md">
              {displayData.headline}{" "}
              <span className="underline decoration-pink-500">{displayData.personName}</span>!
            </h2>

            <div className="relative w-full max-w-md h-72 md:h-96 mx-auto mb-6 rounded-2xl overflow-hidden border-4 border-amber-400/80 shadow-2xl">
              <Image src={displayData.imageUrl} alt={`${displayData.personName}'s billboard`} fill priority className="object-cover" />
            </div>

            <blockquote className="italic text-lg md:text-2xl text-slate-200 bg-slate-950/70 p-4 rounded-xl border-l-4 border-pink-500 mb-4 shadow-inner">
              “{displayData.quote}”
            </blockquote>

            <div className="text-pink-400 font-bold text-base md:text-lg">
              ✨ Wished with love by <span className="text-white">{displayData.senderName}</span>
            </div>
          </motion.article>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 md:p-6 text-center">
        <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Today's Slots</p>
            <p className="text-sm text-slate-200">Book dynamic slots from <span className="text-green-400 font-bold">₹100</span></p>
          </div>

          <Link
            href="/book"
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-extrabold rounded-xl shadow-lg shadow-pink-500/30 transform hover:-translate-y-0.5 transition-all text-center"
          >
            Put Your Friend Up 🚀
          </Link>
        </div>
      </footer>
    </div>
  );
}
