import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Phone, ArrowRight, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login, signup } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'login') {
        const success = await login(formData.email, formData.password);
        if (success) {
          setSuccess('Identity Verified.');
          setTimeout(() => {
            closeAuthModal();
            setFormData({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
          }, 1000);
        } else {
          setError('Access Denied. Credentials Invalid.');
        }
      } else {
        if (!formData.fullName || !formData.email || !formData.password) {
          setError('Identity details required.');
          setLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passcode verification failed.');
          setLoading(false);
          return;
        }

        const success = await signup({
          fullName: formData.fullName,
          email: formData.email,
          mobile: formData.mobile,
          password: formData.password
        });

        if (success) {
          setSuccess('Dossier initialized.');
          setTimeout(() => {
            closeAuthModal();
            setFormData({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
          }, 1000);
        } else {
          setError('Identity already exists.');
        }
      }
    } catch (err) {
      setError('System unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-xl"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="w-full max-w-md bg-[#050505] border border-white/10 pointer-events-auto relative overflow-hidden flex flex-col">
              
              <button onClick={closeAuthModal} className="absolute top-6 right-6 text-white/30 hover:text-white transition-colors z-10">
                <X size={20} />
              </button>

              <div className="p-10 pb-0 text-center shrink-0">
                <h2 className="text-xl font-serif text-white tracking-[0.2em] mb-3">
                  {mode === 'login' ? 'PRIVATE ACCESS' : 'NEW DOSSIER'}
                </h2>
                <p className="text-white/40 text-[10px] uppercase tracking-widest font-light">
                  {mode === 'login' ? 'Access your private order space' : 'Continue your purchase experience'}
                </p>
                <div className="w-8 h-[1px] bg-gold-500 mx-auto mt-6" />
              </div>

              <div className="p-10 space-y-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <AnimatePresence mode="popLayout">
                    {mode === 'signup' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-6 overflow-hidden">
                        <div className="group relative">
                          <input name="fullName" type="text" value={formData.fullName} onChange={handleChange} placeholder="Full Name" className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors placeholder:text-white/20 text-center" />
                        </div>
                        <div className="group relative">
                          <input name="mobile" type="tel" value={formData.mobile} onChange={handleChange} placeholder="Mobile (Optional)" className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors placeholder:text-white/20 text-center" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="group relative">
                    <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email Address" className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors placeholder:text-white/20 text-center" />
                  </div>

                  <div className="group relative">
                    <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Passcode" className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors placeholder:text-white/20 text-center" />
                  </div>

                  <AnimatePresence mode="popLayout">
                    {mode === 'signup' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <div className="group relative mt-6">
                          <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Verify Passcode" className="w-full bg-transparent border-b border-white/20 py-3 text-white text-sm focus:outline-none focus:border-gold-500 transition-colors placeholder:text-white/20 text-center" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {error && <p className="text-[10px] text-red-500 text-center uppercase tracking-widest">{error}</p>}
                  {success && <p className="text-[10px] text-green-500 text-center uppercase tracking-widest">{success}</p>}

                  <button disabled={loading} className="w-full py-4 bg-white/5 border border-white/10 hover:bg-gold-500 hover:text-black hover:border-gold-500 transition-all duration-500 uppercase tracking-[0.2em] text-[10px] font-bold mt-4">
                    {loading ? 'Processing...' : (mode === 'login' ? 'Enter' : 'Create Record')}
                  </button>

                  <div className="text-center pt-2">
                    <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setSuccess(''); }} className="text-[9px] uppercase tracking-widest text-white/30 hover:text-gold-500 transition-colors">
                      {mode === 'login' ? 'Request New Dossier' : 'Return to Login'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;