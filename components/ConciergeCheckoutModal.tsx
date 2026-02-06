import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, ArrowRight, Instagram, RefreshCw, Mail, CheckCircle2, Lock, MessageCircle, Copy, Check, AlertCircle, ExternalLink } from 'lucide-react';
import { getContactUrl, getInteractionDetails, CONCIERGE_CONFIG, generateConciergeMessage } from '../utils/conciergeService';
import { Address } from '../types';

interface ConciergeCheckoutModalProps {
  orderCode: string;
  items: { title: string; variant?: string; price: number }[];
  address: Address;
  channel: string;
  total?: number;
  onConnect: () => void;
  onFinish: () => void;
  onSwitchMethod: () => void;
  onRecordInteraction: (interactionDetails: any) => Promise<void>;
}

const ConciergeCheckoutModal: React.FC<ConciergeCheckoutModalProps> = ({ 
  orderCode, 
  items, 
  address, 
  channel,
  total = 0,
  onConnect,
  onFinish,
  onSwitchMethod,
  onRecordInteraction
}) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'manual_fallback'>('idle');
  const [copied, setCopied] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState('');

  const interactionInfo = getInteractionDetails(channel);

  // Generate the message for the "Manual Copy" fallback text area
  useEffect(() => {
    // Map simplified items back to structure needed for generator if strictly necessary, 
    // or pass simple structure if generator handles it. 
    // Since we updated generator to expect CartItem[], we mock the structure slightly for the visual items passed here.
    const mockItems = items.map(i => ({ 
        title: i.title, 
        selectedSize: i.variant, 
        price: i.price || 0, 
        quantity: 1, 
        id: '0', 
        image: '', 
        category: '' 
    }));
    
    const msg = generateConciergeMessage(orderCode, total, mockItems, address);
    setGeneratedMessage(msg);
  }, [orderCode, items, address, channel, total]);

  const handleConnectClick = async () => {
    setStatus('connecting');

    // Auto-copy for Instagram to ensure message is available for pasting if deep link param fails
    if (channel === 'instagram' && generatedMessage) {
        try {
            await navigator.clipboard.writeText(generatedMessage);
            setCopied(true); // Visual feedback internally, though view changes
        } catch (e) {
            console.warn('Auto-copy failed', e);
        }
    }
    
    // Log the intent
    await onRecordInteraction({
        channel,
        target: interactionInfo.target,
        action: 'click_connect'
    });

    // Trigger external open
    onConnect();

    // Transition UI
    setTimeout(() => {
        setStatus('connected');
    }, 1500);
  };

  const handleManualCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    onRecordInteraction({
        channel,
        target: interactionInfo.target,
        action: 'manual_copy'
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#050505]/95 backdrop-blur-xl"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/10 shadow-[0_0_60px_rgba(212,175,55,0.1)] rounded-sm overflow-hidden"
      >
        {/* Cinematic Header */}
        <div className="h-2 w-full bg-gradient-to-r from-transparent via-gold-500 to-transparent" />
        
        <div className="p-8 md:p-10">
            <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 bg-gold-900/10 border border-gold-500/20 rounded-full flex items-center justify-center mb-6 relative">
                    <Crown size={24} className="text-gold-500" />
                    {status === 'connected' && (
                        <motion.div 
                            initial={{ scale: 0 }} animate={{ scale: 1 }} 
                            className="absolute -right-1 -bottom-1 bg-green-500 text-black rounded-full p-1 border-2 border-black"
                        >
                            <Check size={12} strokeWidth={4} />
                        </motion.div>
                    )}
                </div>
                
                <h2 className="text-2xl font-serif text-white tracking-widest mb-2">
                    {status === 'connected' ? 'VERIFICATION PENDING' : 'DOSSIER REGISTERED'}
                </h2>
                <p className="text-gold-500 text-xs uppercase tracking-[0.2em] mb-1">Ref: {orderCode}</p>
            </div>

            {/* State: Idle / Connecting */}
            {status !== 'connected' && (
                <div className="space-y-6">
                    <p className="text-white/60 text-sm font-light text-center leading-relaxed">
                        Your allocation is reserved. To finalize this acquisition, you must connect with our concierge via <strong>{channel === 'instagram' ? 'Instagram' : channel === 'whatsapp' ? 'WhatsApp' : 'Email'}</strong>.
                        {channel === 'instagram' && <span className="block mt-2 text-[10px] text-gold-500/80 uppercase tracking-wide opacity-80">(Message details auto-copied)</span>}
                    </p>

                    <button 
                        onClick={handleConnectClick}
                        className="w-full py-5 bg-white text-black font-bold text-xs uppercase tracking-[0.2em] hover:bg-gold-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            {channel === 'instagram' && <Instagram size={18} />}
                            {channel === 'whatsapp' && <MessageCircle size={18} />}
                            {channel === 'email' && <Mail size={18} />}
                            {channel === 'instagram' ? 'Copy & Connect' : 'Connect Now'}
                        </span>
                        <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                    </button>

                    {/* Manual Fallback Toggle */}
                    <div className="pt-4 border-t border-white/5">
                        <button 
                            onClick={() => setStatus(prev => prev === 'manual_fallback' ? 'idle' : 'manual_fallback')}
                            className="w-full flex justify-between items-center text-[10px] uppercase tracking-widest text-white/30 hover:text-white transition-colors"
                        >
                            <span>Secure link not opening?</span>
                            <span className="flex items-center gap-1">{status === 'manual_fallback' ? 'Close' : 'View Message'} <ExternalLink size={10} /></span>
                        </button>

                        <AnimatePresence>
                            {status === 'manual_fallback' && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }} 
                                    animate={{ height: 'auto', opacity: 1 }} 
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden mt-4"
                                >
                                    <div className="bg-white/5 border border-white/10 p-4 rounded-sm relative group">
                                        <pre className="text-[10px] text-white/60 whitespace-pre-wrap font-mono leading-relaxed">{generatedMessage}</pre>
                                        <button 
                                            onClick={handleManualCopy}
                                            className="absolute top-2 right-2 p-2 bg-black/50 border border-white/20 hover:bg-white hover:text-black transition-colors rounded-sm"
                                        >
                                            {copied ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <p className="text-[9px] text-white/30 mt-2 text-center">Copy this message and send it to {interactionInfo.target}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* State: Connected */}
            {status === 'connected' && (
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="space-y-6"
                >
                    <div className="bg-green-900/10 border border-green-500/20 p-4 flex items-start gap-3">
                        <Lock size={16} className="text-green-500 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-green-400 text-xs font-bold uppercase tracking-widest mb-1">Protocol Initiated</p>
                            <p className="text-green-400/60 text-[10px] leading-relaxed">
                                Your order is now under personal concierge care.
                                {channel === 'instagram' && " If the message box was empty, paste the copied details."}
                            </p>
                        </div>
                    </div>

                    <p className="text-white/40 text-center text-xs">
                        Did you successfully send the message?
                    </p>

                    <div className="flex gap-4">
                        <button 
                            onClick={handleConnectClick} // Retry
                            className="flex-1 py-4 border border-white/10 text-white/50 hover:text-white hover:border-white transition-colors text-[10px] uppercase tracking-widest font-bold"
                        >
                            Retry Link
                        </button>
                        <button 
                            onClick={onFinish}
                            className="flex-1 py-4 bg-gold-500 text-black hover:bg-white transition-colors text-[10px] uppercase tracking-widest font-bold"
                        >
                            Yes, Message Sent
                        </button>
                    </div>
                </motion.div>
            )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-white/5 border-t border-white/5 flex justify-between items-center">
            {channel !== 'email' ? (
                <button onClick={onSwitchMethod} className="flex items-center gap-2 text-[10px] text-white/40 hover:text-white uppercase tracking-widest transition-colors">
                    <Mail size={12} /> Switch to Email
                </button>
            ) : (
                <span />
            )}
            <div className="flex items-center gap-2 text-[10px] text-gold-500/50 uppercase tracking-widest">
                <AlertCircle size={12} /> 
                {CONCIERGE_CONFIG.SLA_COPY.split('(')[0]}
            </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ConciergeCheckoutModal;