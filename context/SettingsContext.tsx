import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { db } from '../utils/db';

interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  checkoutDisclaimer: string;
  footerText: string;
}

interface ConciergeConfig {
  instagramHandle: string;
  whatsappNumber: string;
  emailAddress: string;
  businessHours: string;
  dmTemplate: string;
}

interface SettingsContextType {
  content: SiteContent;
  concierge: ConciergeConfig;
  refreshSettings: () => Promise<void>;
  loading: boolean;
}

const DEFAULT_CONTENT: SiteContent = {
  heroTitle: 'CINEMATIC REALITY',
  heroSubtitle: 'Crafting immersive visual experiences for the world\'s leading brands and storytellers.',
  ctaText: 'Initiate Request',
  checkoutDisclaimer: 'Submit your allocation request. No payment is required until our curators verify your dossier.',
  footerText: 'Designed in Cinematic Vision'
};

const DEFAULT_CONCIERGE: ConciergeConfig = {
  instagramHandle: 'deuzandco',
  whatsappNumber: '919876543210',
  emailAddress: 'concierge@deuzandco.com',
  businessHours: '9 AM - 9 PM IST',
  dmTemplate: 'Greetings from DEUZ & CO.'
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [concierge, setConcierge] = useState<ConciergeConfig>(DEFAULT_CONCIERGE);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      // In a real app, this endpoint might be public or require a simplified token
      // For now, we assume public access or cached default fallback
      const data = await db.getSystemSettings().catch(() => null);
      if (data) {
        if (data.siteContent) setContent({ ...DEFAULT_CONTENT, ...data.siteContent });
        if (data.conciergeConfig) setConcierge({ ...DEFAULT_CONCIERGE, ...data.conciergeConfig });
      }
    } catch (e) {
      console.warn("Failed to load dynamic settings, using defaults.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ content, concierge, refreshSettings: fetchSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};