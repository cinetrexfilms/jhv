import React from 'react';
import { Instagram, Twitter, Youtube, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

const Footer: React.FC = () => {
  const { content, concierge } = useSettings();

  return (
    <footer className="bg-black border-t border-white/10 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
        
        <div className="mb-12">
          <h2 className="text-3xl font-serif text-white tracking-[0.3em] font-bold">DEUZ & CO</h2>
        </div>

        <div className="flex gap-8 mb-12">
          <a href={`https://instagram.com/${concierge.instagramHandle}`} target="_blank" className="text-white/60 hover:text-white hover:scale-110 transition-all duration-300 p-2 border border-white/10 rounded-full hover:border-white/40">
            <Instagram size={20} />
          </a>
          <a href="#" className="text-white/60 hover:text-white hover:scale-110 transition-all duration-300 p-2 border border-white/10 rounded-full hover:border-white/40">
            <Twitter size={20} />
          </a>
          <a href="#" className="text-white/60 hover:text-white hover:scale-110 transition-all duration-300 p-2 border border-white/10 rounded-full hover:border-white/40">
            <Youtube size={20} />
          </a>
          <a href="#" className="text-white/60 hover:text-white hover:scale-110 transition-all duration-300 p-2 border border-white/10 rounded-full hover:border-white/40">
            <Linkedin size={20} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full max-w-5xl border-b border-white/10 pb-12 mb-12">
           <div className="text-center md:text-left">
              <h3 className="text-gold-500 text-xs uppercase tracking-widest mb-6 font-bold">DEUZ & CO</h3>
              <div className="space-y-4 text-white/60 text-sm">
                 <p className="flex items-center justify-center md:justify-start gap-3"><MapPin size={14} /> 1204, Film City Road, Mumbai, India</p>
                 <p className="flex items-center justify-center md:justify-start gap-3"><Mail size={14} /> {concierge.emailAddress}</p>
                 <p className="flex items-center justify-center md:justify-start gap-3"><Phone size={14} /> +{concierge.whatsappNumber}</p>
              </div>
           </div>
           
           <div className="text-center">
              <h3 className="text-gold-500 text-xs uppercase tracking-widest mb-6 font-bold">Explore</h3>
              <div className="space-y-3 flex flex-col text-sm text-white/40">
                 <a href="#" className="hover:text-white transition-colors">Fashion Store</a>
                 <a href="#" className="hover:text-white transition-colors">Card Game</a>
                 <a href="#" className="hover:text-white transition-colors">Showcase</a>
                 <a href="#" className="hover:text-white transition-colors">About Us</a>
              </div>
           </div>

           <div className="text-center md:text-right">
              <h3 className="text-gold-500 text-xs uppercase tracking-widest mb-6 font-bold">Legal</h3>
              <div className="space-y-3 flex flex-col text-sm text-white/40">
                 <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                 <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
                 <a href="#" className="hover:text-white transition-colors">Return & Refund Policy</a>
                 <a href="#" className="hover:text-white transition-colors">Shipping Policy</a>
              </div>
           </div>
        </div>

        <div className="w-full flex flex-col md:flex-row justify-between items-center text-[10px] text-white/30 uppercase tracking-wider">
          <p>© 2024 DEUZ & CO. All rights reserved.</p>
          <p className="mt-2 md:mt-0">{content.footerText}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;