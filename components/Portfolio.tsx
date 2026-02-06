import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Project } from '../types';

const projects: Project[] = [
  { id: 1, title: 'The Silent Sea', category: 'Feature Film', year: '2023', image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e63?q=80&w=1000&auto=format&fit=crop' },
  { id: 2, title: 'Velvet Hour', category: 'Commercial', year: '2023', image: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=1000&auto=format&fit=crop' },
  { id: 3, title: 'Echoes of Time', category: 'Documentary', year: '2024', image: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?q=80&w=1000&auto=format&fit=crop' },
  { id: 4, title: 'Urban Legend', category: 'Music Video', year: '2024', image: 'https://images.unsplash.com/photo-1495554605298-8d361208bd48?q=80&w=1000&auto=format&fit=crop' },
];

const Portfolio: React.FC = () => {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  // Horizontal scroll logic: moves content left as user scrolls down
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

  return (
    <section id="works" className="bg-black py-20 relative">
      <div className="px-6 md:px-12 mb-12 flex items-end justify-between max-w-7xl mx-auto">
        <div>
          <h2 className="text-gold-500 text-sm font-bold tracking-[0.3em] uppercase mb-4">Selected Works</h2>
          <h3 className="text-4xl md:text-5xl font-serif text-white">Latest Releases</h3>
        </div>
        <a href="#" className="hidden md:block text-xs uppercase tracking-[0.2em] text-white/50 hover:text-white transition-colors border-b border-transparent hover:border-white pb-1">
          View All Projects
        </a>
      </div>

      {/* Horizontal Scroll Container */}
      <div ref={targetRef} className="h-[300vh] relative">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div style={{ x }} className="flex gap-12 px-12">
            {projects.map((project) => (
              <div key={project.id} className="group relative w-[80vw] md:w-[600px] h-[70vh] flex-shrink-0 cursor-none">
                <div className="w-full h-full overflow-hidden bg-cinema-grey relative">
                  <motion.img
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors duration-500" />
                </div>
                
                {/* Project Info */}
                <div className="absolute bottom-0 left-0 p-8 w-full bg-gradient-to-t from-black to-transparent">
                  <div className="overflow-hidden">
                    <motion.h4 
                      initial={{ y: 20, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                      className="text-4xl font-serif text-white mb-2"
                    >
                      {project.title}
                    </motion.h4>
                  </div>
                  <div className="flex justify-between items-center text-xs uppercase tracking-widest text-white/70">
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>
                </div>
              </div>
            ))}
            
            {/* End Card */}
            <div className="w-[400px] h-[70vh] flex flex-col justify-center items-start pl-12 flex-shrink-0">
               <h3 className="text-6xl font-serif text-white/20 mb-8">Next?</h3>
               <a href="#contact" className="text-3xl text-white hover:text-gold-500 font-serif border-b border-white/20 pb-2">
                 Start a Project
               </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;