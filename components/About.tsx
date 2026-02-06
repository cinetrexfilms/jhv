import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const About: React.FC = () => {
  return (
    <section id="about" className="relative py-32 bg-cinema-black px-6 md:px-12 overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-cinema-grey/20 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center relative z-10">
        
        {/* Text Side */}
        <div>
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-gold-500 text-sm font-bold tracking-[0.3em] uppercase mb-8 flex items-center gap-4">
              <span className="w-8 h-[1px] bg-gold-500"></span>
              Our Vision
            </h2>
            <h3 className="text-4xl md:text-5xl lg:text-6xl font-serif text-white leading-tight mb-8">
              We define the <br /> <span className="text-white/30">unseen.</span>
            </h3>
            <p className="text-lg text-gray-400 font-light leading-relaxed mb-6">
              Founded on the principles of classic cinema and modern innovation, DEUZ & CO operates at the intersection of art and technology. We don't just capture moments; we sculpt light and shadow to create emotional resonance.
            </p>
            <p className="text-lg text-gray-400 font-light leading-relaxed">
              From global advertising campaigns to feature-length narratives, our approach remains the same: perfection in every frame.
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-12 border-t border-white/10 pt-12">
            {[
              { label: 'Awards', value: '42+' },
              { label: 'Years', value: '12' },
              { label: 'Projects', value: '150+' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 * idx, duration: 0.8 }}
              >
                <div className="text-3xl font-serif text-white mb-2">{stat.value}</div>
                <div className="text-xs uppercase tracking-widest text-gray-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Image Side */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative aspect-[4/5] overflow-hidden rounded-sm"
          >
            <img 
              src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1000&auto=format&fit=crop" 
              alt="Studio Life" 
              className="object-cover w-full h-full opacity-80 hover:scale-105 transition-transform duration-[2000ms]"
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-transparent to-transparent opacity-60" />
            
            {/* Floating Badge */}
            <div className="absolute bottom-8 right-8 w-24 h-24 rounded-full border border-white/20 backdrop-blur-sm flex items-center justify-center animate-spin-slow">
              <div className="text-[8px] uppercase tracking-widest text-white/80 text-center leading-none">
                Since <br/> 2012
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};

export default About;