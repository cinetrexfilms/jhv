import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MessageCircle, Mail, ShieldCheck, Crown, ChevronRight, Lock, CheckCircle2, UserCheck, Instagram, BadgeCheck, ShieldAlert, AlertCircle } from 'lucide-react';
import { CartItem, Address, OrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { db } from '../utils/db';
import ConciergeCheckoutModal from './ConciergeCheckoutModal';
import { generateConciergeMessage, getContactUrl } from '../utils/conciergeService';

interface CheckoutPageProps {
  onBack: () => void;
  onRegisterConciergeOrder: (details: { address: Address, items: CartItem[], total: number, orderId: string, orderCode: string, paymentStatus: string, orderStatus: OrderStatus, contactMethod: string }) => void;
}

type ContactMethod = 'instagram' | 'whatsapp' | 'email';

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onBack, onRegisterConciergeOrder }) => {
  const { user } = useAuth();
  const { cartItems, total } = useCart();
  const { content } = useSettings();
  
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'processing' | 'modal' | 'locked'>('idle');
  // Store full order details from backend response
  const [generatedOrder, setGeneratedOrder] = useState<{ id: string, code: string, details: any } | null>(null);
  
  const [address, setAddress] = useState<Address>({
    fullName: '', mobile: '', email: '', house: '', street: '', landmark: '', city: '', state: '', pincode: '', type: 'Home'
  });
  
  const [contactMethod, setContactMethod] = useState<ContactMethod>('instagram');
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});

  const isChannelLocked = checkoutStatus !== 'idle';

  useEffect(() => {
    if (cartItems.length === 0 && checkoutStatus === 'idle') {
        onBack();
    }
  }, [cartItems, onBack, checkoutStatus]);

  useEffect(() => {
    if (user) {
      setAddress(prev => ({
        ...prev,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        ...(user.address || {})
      }));
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (checkoutStatus !== 'idle') return;
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof Address]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    setFormError(null);
  };

  const isAddressComplete = (addr: Address) => {
      return (
          addr.fullName?.trim().length > 0 && 
          addr.mobile?.trim().length > 0 && 
          addr.email?.trim().length > 0 && 
          addr.city?.trim().length > 0
      );
  };

  const validate = () => {
    const newErrors: any = {};
    if(!address.fullName) newErrors.fullName = 'Identity required';
    if(!address.mobile) newErrors.mobile = 'Secure contact required';
    if(!address.email) newErrors.email = 'Digital address required';
    if(!address.city) newErrors.city = 'Region required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInitiateRequest = async () => {
    setFormError(null);

    if (!validate()) {
        setFormError("Please complete your client registry.");
        return;
    }

    if (!isAddressComplete(address)) {
        setFormError("Transmission halted. Registry data incomplete.");
        return;
    }
    
    setCheckoutStatus('processing');
    
    try {
        // Artificial delay for cinematic effect
        await new Promise(resolve => setTimeout(resolve, 2000));

        const response = await db.createConciergeOrder({
            items: cartItems,
            address: address,
            total: total,
            contactMethod: contactMethod 
        });
        
        if (response && response.success && response.orderCode && response.orderId) {
            setGeneratedOrder({ 
                id: response.orderId,
                code: response.orderCode,
                details: response.order // Contains items, address, total from backend
            });
            setCheckoutStatus('modal');
        } else {
            throw new Error("Failed to secure allocation ID.");
        }

    } catch (error: any) {
        console.error("Concierge init failed", error);
        
        if (error.message?.includes('locked') || error.message?.includes('active dossier')) {
            setCheckoutStatus('locked');
            return;
        }

        setCheckoutStatus('idle');
        setFormError(error.message || "Connection interrupted. Please try again.");
    }
  };

  const handleConnectConcierge = () => {
     if (!generatedOrder) return;
     // Guaranteed Data Flow: Use the confirmed order details from backend response
     const message = generateConciergeMessage(
         generatedOrder.code, 
         generatedOrder.details.totalAmount, 
         generatedOrder.details.items, 
         generatedOrder.details.shippingAddress
     );
     const url = getContactUrl(contactMethod, message, generatedOrder.code);
     if (url) window.open(url, '_blank');
  };

  const handleRecordInteraction = async (interactionDetails?: any) => {
      if (!generatedOrder) return;
      await db.markConversationStarted(generatedOrder.id, interactionDetails).catch(() => {
          console.warn('Interaction logging skipped (offline)');
      });
  };

  const handleSwitchToEmail = async () => {
     if (!generatedOrder) return;
     try {
         await db.updateOrderChannel(generatedOrder.id, 'email');
     } catch (e) {
         console.warn("Channel update warning", e);
     }
     setContactMethod('email');
     const message = generateConciergeMessage(
         generatedOrder.code, 
         generatedOrder.details.totalAmount, 
         generatedOrder.details.items, 
         generatedOrder.details.shippingAddress
     );
     const url = getContactUrl('email', message, generatedOrder.code);
     if (url) window.open(url, '_blank');
  };

  const handleFinalizeOrder = () => {
     if (!generatedOrder) return;
     onRegisterConciergeOrder({
        address,
        items: cartItems,
        total,
        orderId: generatedOrder.id,
        orderCode: generatedOrder.code,
        paymentStatus: 'Pending',
        orderStatus: 'PENDING_CONCIERGE',
        contactMethod
     });
  };

  if (checkoutStatus === 'locked') {
      return (
        <div className="fixed inset-0 z-[60] bg-[#020202] flex items-center justify-center p-6">
            <div className="max-w-lg w-full text-center relative">
                <div className="absolute inset-0 bg-red-900/10 blur-3xl rounded-full pointer-events-none animate-pulse" />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative z-10 border border-red-500/20 bg-[#080808] p-12 overflow-hidden"
                >
                    <div className="flex justify-center mb-8">
                        <ShieldAlert size={32} className="text-red-500" />
                    </div>
                    <h2 className="text-2xl font-serif text-white tracking-widest mb-4">IDENTITY LOCKED</h2>
                    <p className="text-white/50 text-sm leading-relaxed mb-8">
                        Our records indicate an active dossier is already under review for your identity. 
                    </p>
                    <button 
                        onClick={onBack}
                        className="w-full py-4 border border-white/10 text-white hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-[0.2em] text-xs font-bold"
                    >
                        Return to Gallery
                    </button>
                </motion.div>
            </div>
        </div>
      );
  }

  // Cinematic Processing Overlay
  if (checkoutStatus === 'processing') {
      return (
          <div className="fixed inset-0 z-[100] bg-[#020202] flex items-center justify-center">
              <div className="flex flex-col items-center gap-8">
                  <div className="relative w-24 h-24">
                      <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 border-2 border-white/10 border-t-gold-500 rounded-full"
                      />
                      <motion.div 
                          animate={{ scale: [0.8, 1, 0.8], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute inset-4 bg-gold-900/20 rounded-full blur-md"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                          <Crown size={24} className="text-gold-500" />
                      </div>
                  </div>
                  <div className="text-center space-y-2">
                      <h3 className="text-white font-serif text-xl tracking-[0.2em] animate-pulse">SECURING ALLOCATION</h3>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest">Encrypting Dossier • Notifying Concierge</p>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        className="fixed inset-0 z-[60] bg-[#020202] overflow-y-auto"
    >
       <div className="fixed inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold-900/10 via-black to-black" />

       <AnimatePresence>
         {checkoutStatus === 'modal' && generatedOrder && (
            <ConciergeCheckoutModal 
                orderCode={generatedOrder.code}
                items={generatedOrder.details.items.map((i: any) => ({ title: i.title, variant: i.selectedSize, price: i.price }))}
                address={generatedOrder.details.shippingAddress}
                total={generatedOrder.details.totalAmount}
                channel={contactMethod}
                onConnect={handleConnectConcierge}
                onRecordInteraction={handleRecordInteraction}
                onFinish={handleFinalizeOrder}
                onSwitchMethod={handleSwitchToEmail}
            />
         )}
       </AnimatePresence>
       {/* ... rest of the UI ... */}
       <div className="sticky top-0 z-50 bg-[#020202]/90 backdrop-blur-md border-b border-white/5 px-8 py-6 flex items-center justify-between">
         <button onClick={onBack} disabled={checkoutStatus !== 'idle'} className="disabled:opacity-20 hover:text-gold-500 transition-colors flex items-center gap-2 group">
            <ArrowLeft className="text-white group-hover:text-gold-500 transition-colors" size={18} />
            <span className="text-xs uppercase tracking-widest text-white/60 group-hover:text-white">Return to Gallery</span>
         </button>
         <div className="flex items-center gap-2">
            <Lock size={14} className="text-gold-500" />
            <h1 className="text-sm font-serif text-white tracking-[0.2em]">CONCIERGE REQUEST</h1>
         </div>
       </div>
       
       <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
          
          <div className="lg:col-span-7 space-y-8">
             <div className="bg-[#080808] border border-white/10 p-8 md:p-12 relative overflow-hidden group">
                {/* ... Address Form ... */}
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Crown size={120} />
                </div>
                
                <h2 className="text-3xl font-serif text-white mb-2">Client Registry</h2>
                <p className="text-white/40 text-sm font-light mb-8 max-w-md">
                   {content.checkoutDisclaimer}
                </p>

                <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="group">
                           <label className="text-[10px] uppercase tracking-widest text-gold-500 mb-2 block">Identity</label>
                           <input 
                             name="fullName" 
                             value={address.fullName} 
                             onChange={handleInputChange} 
                             disabled={isChannelLocked}
                             placeholder="Full Name"
                             className={`w-full bg-transparent border-b py-3 text-white focus:border-gold-500 outline-none transition-colors placeholder:text-white/10 font-serif text-lg disabled:opacity-50 disabled:cursor-not-allowed ${errors.fullName ? 'border-red-500' : 'border-white/20'}`} 
                           />
                           {errors.fullName && <span className="text-red-500 text-xs mt-1 block flex items-center gap-1"><AlertCircle size={10}/> {errors.fullName}</span>}
                       </div>
                       <div className="group">
                           <label className="text-[10px] uppercase tracking-widest text-gold-500 mb-2 block">Secure Contact</label>
                           <input 
                             name="mobile" 
                             value={address.mobile} 
                             onChange={handleInputChange} 
                             disabled={isChannelLocked}
                             placeholder="+91 ..."
                             className={`w-full bg-transparent border-b py-3 text-white focus:border-gold-500 outline-none transition-colors placeholder:text-white/10 font-serif text-lg disabled:opacity-50 disabled:cursor-not-allowed ${errors.mobile ? 'border-red-500' : 'border-white/20'}`} 
                           />
                           {errors.mobile && <span className="text-red-500 text-xs mt-1 block flex items-center gap-1"><AlertCircle size={10}/> {errors.mobile}</span>}
                       </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="group">
                           <label className="text-[10px] uppercase tracking-widest text-gold-500 mb-2 block">Digital Address</label>
                           <input 
                             name="email" 
                             value={address.email} 
                             onChange={handleInputChange} 
                             disabled={isChannelLocked}
                             placeholder="For dossier updates"
                             className={`w-full bg-transparent border-b py-3 text-white focus:border-gold-500 outline-none transition-colors placeholder:text-white/10 font-serif text-lg disabled:opacity-50 disabled:cursor-not-allowed ${errors.email ? 'border-red-500' : 'border-white/20'}`} 
                           />
                           {errors.email && <span className="text-red-500 text-xs mt-1 block flex items-center gap-1"><AlertCircle size={10}/> {errors.email}</span>}
                       </div>
                       <div className="group">
                           <label className="text-[10px] uppercase tracking-widest text-gold-500 mb-2 block">Region / City</label>
                           <input 
                             name="city" 
                             value={address.city} 
                             onChange={handleInputChange} 
                             disabled={isChannelLocked}
                             placeholder="Delivery Destination"
                             className={`w-full bg-transparent border-b py-3 text-white focus:border-gold-500 outline-none transition-colors placeholder:text-white/10 font-serif text-lg disabled:opacity-50 disabled:cursor-not-allowed ${errors.city ? 'border-red-500' : 'border-white/20'}`} 
                           />
                           {errors.city && <span className="text-red-500 text-xs mt-1 block flex items-center gap-1"><AlertCircle size={10}/> {errors.city}</span>}
                       </div>
                   </div>
                   <div className="grid grid-cols-1 gap-6">
                       <div className="group">
                           <label className="text-[10px] uppercase tracking-widest text-gold-500 mb-2 block">Full Address</label>
                           <input 
                             name="house" 
                             value={address.house} 
                             onChange={handleInputChange} 
                             disabled={isChannelLocked}
                             placeholder="House/Flat No, Street, Area"
                             className="w-full bg-transparent border-b border-white/20 py-3 text-white focus:border-gold-500 outline-none transition-colors placeholder:text-white/10 font-serif text-lg disabled:opacity-50 disabled:cursor-not-allowed" 
                           />
                       </div>
                   </div>
                </div>

                <div className="mt-12">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 block">Select Communication Channel</label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(['instagram', 'whatsapp', 'email'] as ContactMethod[]).map((method) => (
                            <button 
                              key={method}
                              onClick={() => setContactMethod(method)}
                              disabled={isChannelLocked}
                              className={`relative p-6 border text-left transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group ${contactMethod === method ? 'bg-gold-500/10 border-gold-500' : 'bg-white/5 border-white/5 hover:border-gold-500/30'}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    {method === 'instagram' && <Instagram size={20} className={contactMethod === method ? 'text-gold-500' : 'text-white/40 group-hover:text-white'} />}
                                    {method === 'whatsapp' && <MessageCircle size={20} className={contactMethod === method ? 'text-gold-500' : 'text-white/40 group-hover:text-white'} />}
                                    {method === 'email' && <Mail size={20} className={contactMethod === method ? 'text-gold-500' : 'text-white/40 group-hover:text-white'} />}
                                    <div className={`w-2 h-2 rounded-full transition-colors ${contactMethod === method ? 'bg-gold-500 shadow-[0_0_10px_#D4AF37]' : 'bg-white/10'}`} />
                                </div>
                                <span className={`block text-sm font-serif mb-1 capitalize ${contactMethod === method ? 'text-white' : 'text-white/60'}`}>{method}</span>
                                <span className="text-[10px] text-white/30 uppercase tracking-wider">{method === 'instagram' ? 'Priority' : method === 'whatsapp' ? 'Direct' : 'Standard'}</span>
                            </button>
                        ))}
                    </div>
                </div>
             </div>

             <div className="flex items-center gap-4 text-white/30 text-xs px-4">
                <ShieldCheck size={14} />
                <p>Registry data is encrypted. No immediate payment collected.</p>
             </div>
          </div>
          
          <div className="lg:col-span-5">
             <div className="sticky top-24">
                {/* ... Summary ... */}
                <div className="bg-[#080808] border border-white/10 p-8">
                   <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
                      <h3 className="text-white font-serif tracking-widest">ARTIFACTS</h3>
                      <span className="text-gold-500 font-mono text-xs">{cartItems.length} ITEMS</span>
                   </div>
                   
                   <div className="max-h-[40vh] overflow-y-auto custom-scrollbar space-y-6 mb-8 pr-2">
                      {cartItems.map((item, i) => (
                          <div key={i} className="flex gap-4 group">
                              <div className="w-16 h-20 bg-black overflow-hidden border border-white/5">
                                  <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                              </div>
                              <div className="flex-1">
                                  <h4 className="text-white text-sm font-serif mb-1">{item.title}</h4>
                                  <div className="flex justify-between items-center text-xs">
                                      <span className="text-white/40 uppercase">{item.selectedSize || 'Standard'}</span>
                                      <span className="text-white/40">x{item.quantity}</span>
                                  </div>
                                  <div className="text-gold-500/80 text-xs mt-2">₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                              </div>
                          </div>
                      ))}
                   </div>

                   <div className="space-y-3 pt-6 border-t border-white/10">
                      <div className="flex justify-between items-end">
                          <span className="text-white/40 text-xs uppercase tracking-widest">Estimated Value</span>
                          <span className="text-2xl font-serif text-white">₹{total.toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-right text-[10px] text-white/30 uppercase">Excluding duties & shipping</p>
                   </div>
                </div>

                <div className="mt-4">
                    <div className="flex items-center gap-3 bg-white/5 p-4 border border-gold-500/20 rounded-sm mb-4">
                      <div className="relative">
                        <motion.div 
                          key={contactMethod}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${
                            contactMethod === 'instagram' ? 'bg-gradient-to-tr from-purple-500 to-orange-500' :
                            contactMethod === 'whatsapp' ? 'bg-green-600' :
                            'bg-blue-600'
                          }`}
                        >
                           {contactMethod === 'instagram' && <Instagram size={20} className="text-white" />}
                           {contactMethod === 'whatsapp' && <MessageCircle size={20} className="text-white" />}
                           {contactMethod === 'email' && <Mail size={20} className="text-white" />}
                        </motion.div>
                        <div className="absolute -bottom-1 -right-1 bg-black rounded-full p-0.5">
                           <BadgeCheck size={14} className="text-blue-400 fill-black" />
                        </div>
                      </div>
                      <div>
                        <p className="text-white text-xs font-serif tracking-wide">
                            {contactMethod === 'instagram' ? 'Instagram Concierge' :
                             contactMethod === 'whatsapp' ? 'WhatsApp Desk' :
                             'Email Support'}
                        </p>
                        <p className="text-white/40 text-[9px] uppercase tracking-widest flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> Online • No bots
                        </p>
                      </div>
                    </div>

                    {formError && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 bg-red-900/20 border border-red-500/20 p-3 flex items-center gap-3">
                            <AlertCircle size={16} className="text-red-500" />
                            <p className="text-red-400 text-xs">{formError}</p>
                        </motion.div>
                    )}

                    <button 
                      onClick={handleInitiateRequest}
                      disabled={checkoutStatus === 'processing'}
                      className="w-full py-5 bg-gold-500 text-black font-serif uppercase tracking-[0.2em] text-xs font-bold hover:bg-white transition-all duration-500 flex items-center justify-center gap-3 group relative overflow-hidden disabled:opacity-50"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            {checkoutStatus === 'processing' ? 'Processing...' : content.ctaText.toUpperCase()} <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
                    </button>
                </div>

                <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   transition={{ delay: 0.2 }}
                   className="mt-6 grid grid-cols-2 gap-y-3 gap-x-2 border-t border-white/5 pt-6"
                >
                    <div className="flex items-start gap-2">
                        <UserCheck size={12} className="text-gold-500 mt-[2px] shrink-0" />
                        <span className="text-[9px] text-white/50 uppercase tracking-wider leading-tight">Human verification</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <CheckCircle2 size={12} className="text-gold-500 mt-[2px] shrink-0" />
                        <span className="text-[9px] text-white/50 uppercase tracking-wider leading-tight">Reservation confirmed</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <Lock size={12} className="text-gold-500 mt-[2px] shrink-0" />
                        <span className="text-[9px] text-white/50 uppercase tracking-wider leading-tight">Secure Payment Link</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <BadgeCheck size={12} className="text-gold-500 mt-[2px] shrink-0" />
                        <span className="text-[9px] text-white/50 uppercase tracking-wider leading-tight">Official Channels Only</span>
                    </div>
                </motion.div>
             </div>
          </div>

       </div>
    </motion.div>
  );
};

export default CheckoutPage;