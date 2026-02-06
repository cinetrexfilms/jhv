import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface FashionStoreProps {
  onEnterStore: () => void;
}

const FashionStore: React.FC<FashionStoreProps> = ({ onEnterStore }) => {
  const containerRef = useRef<HTMLElement>(null);
  const [isWalkingIn, setIsWalkingIn] = useState(false);
  
  // Reduced height to 105vh to essentially eliminate dead space while allowing scroll trigger
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 40,
    damping: 20
  });

  const yPos = useTransform(smoothProgress, [0, 1], [50, 0]); 
  const atmosphereOpacity = useTransform(smoothProgress, [0.1, 0.8], [0, 1]);

  const handleEnterClick = () => {
    setIsWalkingIn(true);
    setTimeout(() => {
      onEnterStore();
      setTimeout(() => setIsWalkingIn(false), 2000);
    }, 2000);
  };

  return (
    <section 
      ref={containerRef}
      className="relative h-[105vh] bg-[#020202] flex flex-col items-center overflow-hidden"
    >
      {/* Global Ambient Light for High-End Feel */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-blue-900/5 via-transparent to-gold-900/5 z-0" />

      <div className="sticky top-0 h-screen w-full flex items-center justify-center perspective-[1200px] overflow-hidden">
        
        {/* Volumetric Light Beams (God Rays) */}
        <motion.div 
          style={{ opacity: isWalkingIn ? 0 : atmosphereOpacity }} 
          animate={isWalkingIn ? { opacity: 0 } : {}}
          transition={{ duration: 1 }}
          className="absolute inset-0 pointer-events-none z-10"
        >
           <div className="absolute top-[-20%] left-[20%] w-[200px] h-[150vh] bg-gradient-to-b from-white/5 to-transparent rotate-[15deg] blur-[30px]" />
           <div className="absolute top-[-20%] left-[40%] w-[100px] h-[150vh] bg-gradient-to-b from-white/3 to-transparent rotate-[15deg] blur-[20px]" />
        </motion.div>

        {/* --- 3D PLACEHOLDER CONTAINER --- */}
        <motion.div
          initial={false}
          animate={isWalkingIn ? { 
             z: 1000,        
             opacity: 0,
          } : {}}
          transition={{ 
             duration: 2.5, 
             ease: [0.65, 0, 0.35, 1] 
          }}
          style={{ 
            y: isWalkingIn ? 0 : yPos, 
            transformStyle: "preserve-3d" 
          }}
          className="relative w-[1000px] h-[700px] flex items-center justify-center border border-white/5 bg-white/[0.02] backdrop-blur-sm rounded-xl"
        >
            <div className="text-center opacity-30">
                <p className="font-serif tracking-[0.5em] text-sm uppercase text-white mb-2">3D Space Reserved</p>
                <div className="w-16 h-[1px] bg-gold-500 mx-auto"></div>
            </div>
            
            <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white/20"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white/20"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-white/20"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-white/20"></div>
        </motion.div>

        {/* --- INTERACTION OVERLAY --- */}
        <AnimatePresence>
          {!isWalkingIn && (
             <motion.div 
               initial={{ opacity: 0, y: 50 }}
               whileInView={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 100, transition: { duration: 0.5 } }}
               className="absolute bottom-24 z-50 flex flex-col items-center gap-6"
             >
                <div className="w-[800px] h-32 bg-gradient-to-t from-black via-black/80 to-transparent absolute -top-20 pointer-events-none" />
                
                <motion.button
                  onClick={handleEnterClick}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative px-12 py-5 overflow-hidden bg-white/5 border border-white/10 backdrop-blur-md rounded-none hover:border-gold-500/50 transition-all duration-500 shadow-[0_20px_40px_rgba(0,0,0,0.4)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-gold-600/20 to-transparent translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-700 ease-out" />
                  
                  <div className="relative flex flex-col items-center gap-1">
                    <div className="flex items-center gap-3">
                      <span className="text-sm uppercase tracking-[0.3em] text-white font-medium group-hover:text-gold-200 transition-colors">Enter Flagship</span>
                      <ArrowUpRight size={16} className="text-gold-500 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    </div>
                    <div className="w-full h-[1px] bg-white/20 mt-1 group-hover:bg-gold-500 transition-colors duration-500 scale-x-0 group-hover:scale-x-100 origin-left" />
                  </div>
                </motion.button>
             </motion.div>
          )}
        </AnimatePresence>
        
        {/* Cinematic POV Transition Overlay */}
        {isWalkingIn && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ duration: 1.5, delay: 0.5 }}
             className="absolute inset-0 pointer-events-none z-[100] bg-black"
           >
              <motion.div 
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: 1 }}
                 className="absolute inset-0 flex items-center justify-center"
              >
                 <h1 className="text-4xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-gold-300 to-gold-600 tracking-[0.5em]">DEUZ & CO</h1>
              </motion.div>
           </motion.div>
        )}

      </div>
    </section>
  );
};

export default FashionStore;