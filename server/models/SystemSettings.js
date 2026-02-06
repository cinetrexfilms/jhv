import { run, get } from '../config/db.js';

const DEFAULT_KEY = 'global_config';

const DEFAULT_SETTINGS = {
    conciergeConfig: {
        instagramHandle: 'deuzandco',
        whatsappNumber: '919876543210',
        emailAddress: 'concierge@deuzandco.com',
        businessHours: '9 AM - 9 PM IST',
        dmTemplate: 'Greetings from DEUZ & CO.'
    },
    siteContent: {
        heroTitle: 'CINEMATIC REALITY',
        heroSubtitle: 'Crafting immersive visual experiences for the world\'s leading brands and storytellers.',
        ctaText: 'Initiate Request',
        checkoutDisclaimer: 'Submit your allocation request. No payment is required until our curators verify your dossier.',
        footerText: 'Designed in Cinematic Vision'
    }
};

class SystemSettings {
  constructor(data) {
    this.key = data.key;
    const parsed = typeof data.value === 'string' ? JSON.parse(data.value) : (data.value || {});
    this.conciergeConfig = { ...DEFAULT_SETTINGS.conciergeConfig, ...parsed.conciergeConfig };
    this.siteContent = { ...DEFAULT_SETTINGS.siteContent, ...parsed.siteContent };
    this._id = data.rowid || 1;
  }

  // Simulate Mongoose's findOneAndUpdate for simpler controller migration
  static async findOneAndUpdate(filter, update, options) {
    let row = await get('SELECT * FROM settings WHERE key = ?', [DEFAULT_KEY]);
    
    if (!row) {
       await run('INSERT INTO settings (key, value) VALUES (?, ?)', [DEFAULT_KEY, JSON.stringify(DEFAULT_SETTINGS)]);
       row = { key: DEFAULT_KEY, value: JSON.stringify(DEFAULT_SETTINGS) };
    }
    
    return new SystemSettings(row);
  }
  
  static async findOne(query) {
      const row = await get('SELECT * FROM settings WHERE key = ?', [DEFAULT_KEY]);
      if (!row) {
          // Return defaults loosely wrapped
          return new SystemSettings({ key: DEFAULT_KEY, value: JSON.stringify(DEFAULT_SETTINGS) });
      }
      return new SystemSettings(row);
  }

  async save() {
      const val = { conciergeConfig: this.conciergeConfig, siteContent: this.siteContent };
      await run('UPDATE settings SET value = ? WHERE key = ?', [JSON.stringify(val), this.key]);
      return this;
  }
}

export default SystemSettings;