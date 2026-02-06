import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useSettings } from '../context/SettingsContext';

const Hero: React.FC = () => {
  const { content } = useSettings();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 300]); 
  const opacity = useTransform(scrollY, [0, 600], [1, 0]);
  const scale = useTransform(scrollY, [0, 1000], [1.1, 1]); 

  // Cinematic Easing
  const ease = [0.22, 1, 0.36, 1];

  const letterContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.5
      }
    }
  };

  const letterAnimation = {
    hidden: { y: 100, opacity: 0 },
    show: { 
      y: 0, 
      opacity: 1,
      transition: { ease, duration: 1 } 
    }
  };

  const titleText = content.heroTitle || "CINEMATIC";

  return (
    <section id="home" className="relative h-screen w-full overflow-hidden bg-black">
      {/* Parallax Background */}
      <motion.div 
        style={{ y, opacity, scale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=2525&auto=format&fit=crop')] bg-cover bg-center opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-transparent to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-cinema-black/80 via-transparent to-cinema-black/80" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease }}
          className="mb-8"
        >
          <span className="text-gold-400 text-[10px] md:text-xs uppercase tracking-[0.5em] font-medium border border-gold-500/30 px-4 py-2 rounded-full backdrop-blur-sm">
            Est. 2024 • Los Angeles
          </span>
        </motion.div>

        {/* Staggered Title Reveal */}
        <motion.h1
          variants={letterContainer}
          initial="hidden"
          animate="show"
          className="text-5xl md:text-7xl lg:text-9xl font-serif text-white tracking-widest leading-[1.1] mix-blend-screen overflow-hidden max-w-5xl"
        >
          <div className="flex justify-center flex-wrap overflow-hidden gap-x-4">
            {titleText.split(" ").map((word, wIdx) => (
                <span key={wIdx} className="inline-block whitespace-nowrap">
                    {Array.from(word).map((char, i) => (
                    <motion.span key={i} variants={letterAnimation} className="inline-block">
                        {char}
                    </motion.span>
                    ))}
                </span>
            ))}
          </div>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.4, ease }}
          className="mt-12 max-w-lg text-sm md:text-base text-gray-300 font-light tracking-wide leading-relaxed"
        >
          {content.heroSubtitle}
        </motion.p>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">Scroll</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-white/0 via-white/40 to-white/0 overflow-hidden relative">
          <motion.div
            className="absolute top-0 left-0 w-full h-1/2 bg-gold-500"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;