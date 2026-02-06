import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Star, Heart, Filter, ChevronDown, Check, ShieldCheck, RefreshCw, AlertCircle, Crown, Lock } from 'lucide-react';
import { CartItem, WishlistItem } from '../types';
import { db } from '../utils/db';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface ProductPageProps {
  onBack: () => void;
  onBuyNow: (item: Omit<CartItem, 'quantity'>) => void;
  onToggleWishlist: (item: WishlistItem) => void;
  wishlistItems: WishlistItem[];
}

// Fallback data
const FALLBACK_PRODUCTS = [
  {
    id: 'eau-de-nuit',
    title: 'Eau De Nuit',
    price: 4500,
    category: 'Fragrance',
    image: 'https://images.unsplash.com/photo-1595425232757-7973752e5052?q=80&w=1000&auto=format&fit=crop',
    description: 'A fragrance forged in the heart of a dying star. Notes of dark amber, crushed velvet, and forgotten memories.',
    details: { notes: 'Black Dahlia, Oud, Smoke', volume: '100ml / 3.4 fl oz' },
    inStock: true,
    countInStock: 50,
    sizes: ['50ml', '100ml', '200ml']
  },
  {
    id: 'void-silk-robe',
    title: 'Void Silk Robe',
    price: 8500,
    category: 'Apparel',
    image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=1000&auto=format&fit=crop',
    description: 'Woven from ethically sourced midnight silk. Features hand-embroidered constellations.',
    details: { material: '100% Mulberry Silk', size: 'One Size' },
    inStock: true,
    countInStock: 50,
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'obsidian-vessel',
    title: 'Obsidian Vessel',
    price: 12000,
    category: 'Artifacts',
    image: 'https://images.unsplash.com/photo-1616401784845-180886ba9ca8?q=80&w=1000&auto=format&fit=crop',
    description: 'Hand-carved volcanic glass. A statement piece for the modern sanctuary.',
    details: { weight: '2.5kg', origin: 'Iceland' },
    inStock: false,
    countInStock: 0,
    sizes: [],
    uniquenessTag: '1-of-1'
  },
  {
    id: 'deuz-chronograph',
    title: 'DEUZ Chronograph',
    price: 35000,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=1000&auto=format&fit=crop',
    description: 'Limited edition timepiece. Sapphire crystal with gold-dust infused dial.',
    details: { movement: 'Swiss Automatic', resistance: '50m' },
    inStock: true,
    countInStock: 5,
    sizes: ['38mm', '42mm'],
    uniquenessTag: 'Limited Run'
  }
];

const ProductPage: React.FC<ProductPageProps> = ({ 
  onBack, 
  onBuyNow,
  onToggleWishlist,
  wishlistItems
}) => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortOption, setSortOption] = useState('Featured');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [showPolicy, setShowPolicy] = useState(false);
  const [error, setError] = useState('');
  
  const { addToCart } = useCart();
  const { openAuthModal, user } = useAuth();

  // Fetch Products on Mount
  useEffect(() => {
    const fetchProducts = async () => {
        try {
            // Fix: Cast to any[] because mock db returns Promise<never>
            const data = await db.getProducts() as any[];
            if (data && data.length > 0) {
                // Map Backend Model to Frontend UI
                const mapped = data.map((p: any) => ({
                    id: p._id,
                    title: p.title,
                    price: p.price,
                    category: p.category,
                    image: p.image,
                    description: p.description,
                    details: p.details || {},
                    inStock: p.countInStock > 0,
                    countInStock: p.countInStock,
                    isArchived: p.isArchived, // Add archived state
                    sizes: p.sizes || [],
                    uniquenessTag: p.uniquenessTag
                }));
                // Filter out archived products for the public store
                setProducts(mapped.filter((p: any) => !p.isArchived));
            } else {
                setProducts(FALLBACK_PRODUCTS);
            }
        } catch (e) {
            console.error(e);
            setProducts(FALLBACK_PRODUCTS);
        } finally {
            setLoading(false);
        }
    };
    fetchProducts();
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.category)))], [products]);
  
  const sortOptions = [
    'Featured', 
    'Latest Arrivals', 
    'Price: Low to High', 
    'Price: High to Low',
    'Name: A-Z',
    'Name: Z-A'
  ];

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (filterCategory !== 'All') {
      result = result.filter(p => p.category === filterCategory);
    }

    switch (sortOption) {
      case 'Price: Low to High':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'Price: High to Low':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'Latest Arrivals':
        result.reverse();
        break;
      case 'Name: A-Z':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'Name: Z-A':
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'Featured':
      default:
        break;
    }

    return result;
  }, [products, filterCategory, sortOption]);

  const isInWishlist = (id: string | number) => wishlistItems.some(i => i.id === id);

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    setSelectedSize('');
    setError('');
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    if (selectedProduct.sizes && selectedProduct.sizes.length > 0 && !selectedSize) {
      setError('Configuration required.');
      return;
    }
    addToCart({ 
        ...selectedProduct, 
        selectedSize,
        maxStock: selectedProduct.countInStock 
    });
  };

  const handleBuyNow = () => {
    if (!selectedProduct) return;
    if (selectedProduct.sizes && selectedProduct.sizes.length > 0 && !selectedSize) {
      setError('Configuration required.');
      return;
    }
    addToCart({ ...selectedProduct, selectedSize });
    
    if (!user) {
        openAuthModal();
    } else {
        onBuyNow({ ...selectedProduct, selectedSize });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    },
    exit: { opacity: 0 }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50, damping: 20 } },
    exit: { opacity: 0, y: -20 }
  };

  if (loading) {
     return <div className="fixed inset-0 z-50 bg-[#050505] flex items-center justify-center text-white">Loading Collection...</div>;
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="fixed inset-0 z-50 bg-[#050505] overflow-y-auto overflow-x-hidden"
    >
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-8 md:p-12 mix-blend-difference pointer-events-none">
        <div className="pointer-events-auto">
          <button 
            onClick={() => selectedProduct ? setSelectedProduct(null) : onBack()}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300 ease-out" />
            <span className="uppercase tracking-[0.2em] text-xs">
              {selectedProduct ? 'Back to Collection' : 'Exit Store'}
            </span>
          </button>
        </div>
        <div className="text-2xl font-serif text-white tracking-[0.2em]">DEUZ & CO</div>
        <div className="w-6" /> 
      </nav>

      <AnimatePresence mode="wait">
        {selectedProduct ? (
          // --- PRODUCT DETAIL VIEW ---
          <motion.div
            key="detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-screen flex flex-col md:flex-row"
          >
            {/* Left: Product Visuals */}
            <div className="w-full md:w-1/2 h-[60vh] md:h-screen relative bg-[#080808] flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold-900/10 via-black to-black opacity-50" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute w-[800px] h-[800px] border border-white/5 rounded-full"
              />
              
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 40 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                className="relative z-10 w-64 md:w-96 aspect-[3/4] group perspective-[1000px]"
              >
                 <motion.img 
                   src={selectedProduct.image} 
                   alt={selectedProduct.title}
                   layoutId={`product-image-${selectedProduct.id}`}
                   className={`w-full h-full object-cover rounded-sm shadow-[0_30px_60px_rgba(0,0,0,0.9)] ${!selectedProduct.inStock && selectedProduct.uniquenessTag ? 'grayscale contrast-125' : ''}`}
                 />
                 <div className="absolute -bottom-12 left-0 right-0 h-32 bg-gradient-to-t from-black via-transparent to-transparent z-20" />
                 
                 {/* Visual Badge for 1-of-1 Sold */}
                 {!selectedProduct.inStock && selectedProduct.uniquenessTag && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                        <div className="border border-white/20 p-6 text-center bg-black/80">
                            <Lock size={32} className="text-white/40 mx-auto mb-2" />
                            <p className="text-white font-serif tracking-widest text-lg">ARCHIVED</p>
                            <p className="text-gold-500 text-[9px] uppercase tracking-[0.3em] mt-1">ONE OF ONE — ARCHIVED</p>
                        </div>
                    </div>
                 )}
              </motion.div>
            </div>

            {/* Right: Details */}
            <div className="w-full md:w-1/2 min-h-screen flex flex-col justify-center px-8 md:px-20 py-24 bg-[#050505]">
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4 text-gold-500">
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                    <span className="text-[10px] uppercase tracking-widest">{selectedProduct.category}</span>
                  </div>
                  <div className={`flex items-center gap-2 text-xs uppercase tracking-widest ${selectedProduct.inStock ? 'text-green-500' : 'text-gold-500/50'}`}>
                    {selectedProduct.inStock ? <Check size={14} /> : <AlertCircle size={14} />}
                    {selectedProduct.inStock ? 'Available' : 'Allocation Exhausted'}
                  </div>
                </div>

                {selectedProduct.uniquenessTag && (
                  <div className="inline-flex items-center gap-2 border border-gold-500/50 px-3 py-1 mb-6 bg-gold-500/10">
                    <Crown size={12} className="text-gold-500" />
                    <span className="text-[9px] text-gold-500 uppercase tracking-[0.2em] font-bold">
                      {selectedProduct.uniquenessTag} — NEVER RESTOCKED
                    </span>
                  </div>
                )}

                <motion.h1 
                  layoutId={`product-title-${selectedProduct.id}`}
                  className="text-4xl md:text-6xl font-serif text-white mb-6 leading-tight"
                >
                  {selectedProduct.title}
                </motion.h1>

                <p className="text-white/60 font-light leading-relaxed mb-8">
                  {selectedProduct.description}
                </p>

                <div className="flex items-end gap-6 mb-8">
                   <motion.span 
                    layoutId={`product-price-${selectedProduct.id}`}
                    className="text-3xl font-serif text-white"
                   >
                     ₹{selectedProduct.price.toLocaleString('en-IN')}
                   </motion.span>
                   <span className="text-sm text-white/40 mb-2 uppercase tracking-widest">INR (Inclusive of all taxes)</span>
                </div>

                {selectedProduct.sizes && selectedProduct.sizes.length > 0 && selectedProduct.category !== 'card' && (
                  <div className="mb-8">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs uppercase tracking-widest text-white/60">Select Configuration</span>
                      <button className="text-[10px] uppercase text-gold-500 underline hover:text-white transition-colors">Size Guide</button>
                    </div>
                    <div className="flex gap-4">
                      {selectedProduct.sizes.map((size: string) => (
                        <button
                          key={size}
                          onClick={() => { setSelectedSize(size); setError(''); }}
                          disabled={!selectedProduct.inStock}
                          className={`w-12 h-12 flex items-center justify-center border text-xs font-medium transition-all duration-300 ${
                            selectedSize === size 
                              ? 'border-gold-500 bg-gold-500 text-black scale-110' 
                              : 'border-white/20 text-white/60 hover:border-white hover:text-white hover:scale-105 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    {error && (
                        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-gold-500 text-xs mt-2 flex items-center gap-1">
                            <AlertCircle size={12} />
                            <span className="uppercase tracking-wide text-[10px]">Let's fix this:</span> {error}
                        </motion.div>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-4 mb-8">
                  {!selectedProduct.inStock && selectedProduct.uniquenessTag ? (
                      <div className="w-full py-6 bg-white/5 border border-white/10 text-center flex flex-col items-center justify-center gap-2 cursor-not-allowed opacity-70">
                          <Lock size={16} className="text-white/40" />
                          <span className="text-white/40 text-[10px] uppercase tracking-[0.3em]">Acquisition Closed</span>
                      </div>
                  ) : (
                      <div className="flex gap-4">
                        <button 
                          onClick={handleBuyNow}
                          disabled={!selectedProduct.inStock}
                          className="flex-1 bg-white text-black py-4 px-8 uppercase tracking-[0.2em] text-xs font-bold hover:bg-gold-500 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                        >
                          Acquire
                        </button>
                        <button 
                          onClick={handleAddToCart}
                          disabled={!selectedProduct.inStock}
                          className="flex-1 border border-white/20 text-white py-4 px-8 uppercase tracking-[0.2em] text-xs font-bold hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                        >
                          Add to Collection
                        </button>
                        <button 
                          onClick={() => onToggleWishlist(selectedProduct)}
                          className={`px-6 border transition-all duration-300 flex items-center justify-center hover:scale-[1.1] active:scale-[0.9] ${
                            isInWishlist(selectedProduct.id)
                              ? 'border-red-500 text-red-500' 
                              : 'border-white/20 hover:border-white text-white'
                          }`}
                        >
                          <Heart 
                            size={20} 
                            fill={isInWishlist(selectedProduct.id) ? "currentColor" : "none"} 
                            strokeWidth={1}
                          />
                        </button>
                      </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-4">
                  <button 
                    onClick={() => setShowPolicy(!showPolicy)}
                    className="flex justify-between items-center w-full py-4 text-left group"
                  >
                    <span className="text-xs uppercase tracking-widest text-white/80 group-hover:text-gold-500 transition-colors">Policies & Warranty</span>
                    <ChevronDown size={16} className={`text-white/40 transition-transform duration-500 ${showPolicy ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <AnimatePresence>
                    {showPolicy && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 space-y-4 text-sm text-white/50 font-light">
                          <div className="flex gap-3">
                            <ShieldCheck className="shrink-0 text-gold-500" size={18} />
                            <div>
                              <strong className="text-white block mb-1">Authenticity Guaranteed</strong>
                              Every item is verified by our master curators.
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <RefreshCw className="shrink-0 text-gold-500" size={18} />
                            <div>
                              <strong className="text-white block mb-1">7-Day Return Policy</strong>
                              Easy returns on unworn items with tags attached.
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {selectedProduct.details && (
                    <div className="border-t border-white/10 pt-6 mt-4">
                       <div className="grid grid-cols-2 gap-4">
                          {Object.entries(selectedProduct.details).map(([key, value]) => (
                            <div key={key}>
                               <h4 className="text-white text-xs uppercase tracking-widest mb-2">{key}</h4>
                               <p className="text-white/40 text-sm">{value as string}</p>
                            </div>
                          ))}
                       </div>
                    </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          // --- STORE COLLECTION GRID VIEW ---
          <motion.div
             key="grid"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
             className="min-h-screen pt-32 px-6 md:px-12 max-w-7xl mx-auto pb-20"
          >
             {/* Header & Controls */}
             <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8 border-b border-white/10 pb-8">
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 transition={{ duration: 0.8, delay: 0.2 }}
               >
                 <h1 className="text-4xl md:text-6xl font-serif text-white mb-4">The Collection</h1>
                 <p className="text-white/40 text-sm max-w-md">Curated artifacts of light and shadow.</p>
               </motion.div>
               
               <div className="flex flex-col md:flex-row gap-6 w-full md:w-auto">
                 {/* Sort Dropdown */}
                 <div className="relative group z-30">
                    <button className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/70 hover:text-white transition-colors">
                      Sort: {sortOption} <ChevronDown size={14} />
                    </button>
                    <div className="absolute right-0 top-full mt-2 w-56 bg-[#0A0A0A] border border-white/10 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto shadow-2xl translate-y-2 group-hover:translate-y-0">
                       {sortOptions.map(opt => (
                         <button 
                           key={opt}
                           onClick={() => setSortOption(opt)}
                           className={`block w-full text-left px-6 py-3 text-xs uppercase tracking-widest transition-colors ${
                             sortOption === opt ? 'bg-white/10 text-gold-500' : 'text-white/50 hover:bg-white/5 hover:text-white'
                           }`}
                         >
                           {opt}
                         </button>
                       ))}
                    </div>
                 </div>

                 {/* Mobile Filter Toggle */}
                 <button 
                   onClick={() => setIsFilterOpen(!isFilterOpen)}
                   className="md:hidden flex items-center gap-2 text-xs uppercase tracking-widest text-gold-500"
                 >
                   <Filter size={14} /> Filters
                 </button>
               </div>
             </div>

             <div className="flex flex-col md:flex-row gap-12">
                {/* Sidebar Filters */}
                <aside className={`md:w-64 space-y-8 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
                   <div>
                     <h3 className="text-gold-500 text-xs font-bold uppercase tracking-widest mb-6">Categories</h3>
                     <div className="space-y-4">
                       {categories.map(cat => (
                         <button
                           key={cat}
                           onClick={() => setFilterCategory(cat)}
                           className={`block text-xs uppercase tracking-widest transition-all duration-300 ${
                             filterCategory === cat ? 'text-white pl-4 border-l-2 border-gold-500' : 'text-white/40 hover:text-white hover:pl-2'
                           }`}
                         >
                           {cat}
                         </button>
                       ))}
                     </div>
                   </div>
                </aside>

                {/* Product Grid */}
                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16"
                >
                   <AnimatePresence>
                   {filteredProducts.map((product) => (
                     <motion.div
                       layout
                       variants={itemVariants}
                       key={product.id}
                       onClick={() => handleProductSelect(product)}
                       className="group cursor-pointer"
                       whileHover={{ y: -10 }}
                       transition={{ type: "spring", stiffness: 200, damping: 20 }}
                     >
                        <div className="w-full aspect-[3/4] overflow-hidden bg-[#0A0A0A] relative mb-6 rounded-sm">
                           <motion.img 
                             layoutId={`product-image-${product.id}`}
                             src={product.image} 
                             alt={product.title} 
                             className={`w-full h-full object-cover transition-all duration-700 ${product.inStock ? 'opacity-80 group-hover:opacity-100 group-hover:scale-105' : 'opacity-40 grayscale'}`} 
                           />
                           <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                           
                           {!product.inStock && (
                             <div className="absolute inset-0 flex items-center justify-center">
                               <div className="bg-black/80 px-4 py-2 text-white text-xs uppercase tracking-widest border border-white/20 backdrop-blur-sm">
                                   {product.uniquenessTag ? 'ONE OF ONE — ARCHIVED' : 'Waitlist Only'}
                               </div>
                             </div>
                           )}
                           
                           {/* Small Badge on Grid Card */}
                           {product.uniquenessTag && (
                               <div className="absolute top-2 left-2 bg-gold-500/10 border border-gold-500/20 backdrop-blur-md px-2 py-1">
                                   <div className="flex items-center gap-1">
                                       <Crown size={10} className="text-gold-500" />
                                       <span className="text-[8px] uppercase tracking-widest text-gold-500 font-bold">{product.uniquenessTag}</span>
                                   </div>
                               </div>
                           )}

                           {product.inStock && (
                            <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.22,1,0.36,1] flex justify-between items-center bg-gradient-to-t from-black to-transparent">
                                <span className="text-[10px] uppercase tracking-widest text-white">View Details</span>
                            </div>
                           )}
                        </div>
                        
                        <div className="flex justify-between items-start">
                           <div>
                              <motion.h3 layoutId={`product-title-${product.id}`} className="text-lg font-serif text-white mb-1 group-hover:text-gold-400 transition-colors">{product.title}</motion.h3>
                              <p className="text-xs text-white/40 uppercase tracking-widest">{product.category}</p>
                           </div>
                           <motion.span layoutId={`product-price-${product.id}`} className="text-gold-500 font-serif">₹{product.price.toLocaleString('en-IN')}</motion.span>
                        </div>
                     </motion.div>
                   ))}
                   </AnimatePresence>
                </motion.div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProductPage;