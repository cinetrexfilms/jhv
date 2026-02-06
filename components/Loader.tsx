import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface LoaderProps {
  onLoadingComplete: () => void;
}

const Loader: React.FC<LoaderProps> = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Non-linear loading simulation
    const steps = [
      { increment: 1, delay: 30 },
      { increment: 2, delay: 50 },
      { increment: 5, delay: 20 },
      { increment: 1, delay: 100 },
    ];
    
    let currentProgress = 0;
    
    const runLoader = async () => {
      while (currentProgress < 100) {
        const step = steps[Math.floor(Math.random() * steps.length)];
        currentProgress = Math.min(currentProgress + step.increment, 100);
        setProgress(currentProgress);
        await new Promise(r => setTimeout(r, step.delay));
      }
      
      // Artificial delay at 100% before revealing
      setTimeout(() => {
        onLoadingComplete();
      }, 500);
    };

    runLoader();
  }, [onLoadingComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] text-white"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ 
        clipPath: "inset(100% 0% 0% 0%)",
        transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } 
      }}
    >
      <div className="relative w-full max-w-md px-10 flex flex-col items-center">
        {/* Cinematic Lens Flare / Abstract Shape */}
        <div className="relative w-24 h-24 mb-12 flex items-center justify-center">
           <motion.div 
             animate={{ rotate: 360 }}
             transition={{ duration: 8, ease: "linear", repeat: Infinity }}
             className="absolute inset-0 border border-white/10 rounded-full border-t-white/40"
           />
           <motion.div 
             animate={{ rotate: -360 }}
             transition={{ duration: 12, ease: "linear", repeat: Infinity }}
             className="absolute inset-2 border border-white/5 rounded-full border-b-gold-500/30"
           />
           <motion.div
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             transition={{ duration: 1 }}
             className="text-2xl font-serif text-gold-500 tracking-widest"
           >
             D
           </motion.div>
        </div>

        {/* Text Reveal */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-sm md:text-base font-serif tracking-[0.4em] text-white/80 mb-8 text-center"
        >
          DEUZ & CO
        </motion.h1>

        {/* Progress Bar */}
        <div className="w-full h-[1px] bg-white/10 relative overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 bottom-0 bg-gold-500"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "linear", duration: 0.1 }}
          />
        </div>

        {/* Counter */}
        <div className="w-full flex justify-between mt-2">
           <span className="text-[10px] text-white/30 uppercase tracking-widest">Loading Assets</span>
           <span className="text-[10px] font-mono text-gold-500">{progress}%</span>
        </div>
      </div>
    </motion.div>
  );
};

export default Loader;