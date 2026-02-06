import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  onCheckout: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout }) => {
  const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, total, cartLoading } = useCart();

  const handleCheckout = () => {
    if (cartItems.length === 0) {
        alert("Your collection is empty.");
        return;
    }
    setIsCartOpen(false);
    onCheckout();
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-[70] w-full md:w-[450px] bg-[#0A0A0A] border-l border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/10 flex justify-between items-center bg-[#050505] relative">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-gold-500" />
                <h2 className="text-xl font-serif text-white tracking-widest">COLLECTION</h2>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="text-white/50 hover:text-white transition-colors">
                <X size={24} />
              </button>
              {cartLoading && (
                  <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gold-500/20 overflow-hidden">
                      <div className="w-full h-full bg-gold-500 animate-pulse origin-left"></div>
                  </div>
              )}
            </div>

            {/* Items */}
            <div className={`flex-1 overflow-y-auto p-8 space-y-8 ${cartLoading ? 'opacity-70 pointer-events-none' : ''} transition-opacity duration-200`}>
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-white/30 space-y-4">
                  <ShoppingBag size={48} strokeWidth={1} />
                  <p className="font-serif tracking-widest text-sm">YOUR COLLECTION AWAITS</p>
                </div>
              ) : (
                cartItems.map((item, index) => (
                  <motion.div 
                    layout
                    key={`${item.cartItemId || item.id}-${index}`} 
                    className="flex gap-4 bg-white/5 p-4 rounded-sm border border-white/5 relative group"
                  >
                    <div className="w-20 h-24 bg-black shrink-0 overflow-hidden relative">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-80" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-white font-serif tracking-wider text-sm">{item.title}</h3>
                          <button 
                            onClick={() => removeFromCart(item.cartItemId)}
                            className="text-white/30 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <p className="text-gold-500 text-xs">₹{item.price.toLocaleString('en-IN')}</p>
                          {item.selectedSize && <span className="text-[10px] text-white/50 border border-white/20 px-1">{item.selectedSize}</span>}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                           <div className="flex items-center gap-3 bg-black border border-white/10 px-2 py-1">
                             <button 
                               onClick={() => updateQuantity(item.cartItemId, -1)}
                               disabled={item.quantity <= 1 || cartLoading}
                               className="text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                             >
                               <Minus size={12} />
                             </button>
                             <span className="text-xs w-4 text-center">{item.quantity}</span>
                             <button 
                               onClick={() => updateQuantity(item.cartItemId, 1)}
                               disabled={cartLoading || (item.maxStock !== undefined && item.quantity >= item.maxStock)}
                               className="text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                             >
                               <Plus size={12} />
                             </button>
                           </div>
                           {item.maxStock !== undefined && item.quantity >= item.maxStock && (
                             <span className="text-[9px] text-red-500 uppercase tracking-wider">Max Stock</span>
                           )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-8 border-t border-white/10 bg-[#050505]">
              <div className="flex justify-between items-center mb-6">
                <span className="text-white/60 text-xs uppercase tracking-widest">Total</span>
                <span className="text-2xl font-serif text-white">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={cartItems.length === 0 || cartLoading}
                className="w-full py-4 bg-white text-black hover:bg-gold-500 hover:text-white disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-black transition-colors duration-300 font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
              >
                {cartLoading ? (
                    <motion.span 
                        animate={{ opacity: [0.5, 1, 0.5] }} 
                        transition={{ duration: 1.5, repeat: Infinity }}
                    >
                        Updating...
                    </motion.span>
                ) : 'Enter Concierge Flow'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;