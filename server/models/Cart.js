import { run, get } from '../config/db.js';

class Cart {
  constructor(data) {
    this._id = data.id;
    this.id = data.id;
    this.userId = data.userId;
    this.items = data.items ? JSON.parse(data.items) : [];
  }

  static async findOne({ user }) {
    const row = await get('SELECT * FROM carts WHERE userId = ?', [user]);
    if (!row) return null;
    return new Cart(row);
  }

  static async create({ user, items = [] }) {
    const result = await run('INSERT INTO carts (userId, items) VALUES (?, ?)', [user, JSON.stringify(items)]);
    return new Cart({ id: result.lastID, userId: user, items: JSON.stringify(items) });
  }
  
  static async findById(id) {
      const row = await get('SELECT * FROM carts WHERE id = ?', [id]);
      if (!row) return null;
      return new Cart(row);
  }
  
  async save() {
      await run('UPDATE carts SET items = ? WHERE id = ?', [JSON.stringify(this.items), this.id]);
      return this;
  }
  
  // Helper to simulate populate('items.product')
  async populate(path) {
      if (path === 'items.product') {
          // This would ideally require importing Product model, but circular dep risk.
          // In a simple SQL setup, we often do this enrichment in the controller or service layer.
          // For now, assume controller does the lookup if needed or we skip deep population logic here.
      }
      return this;
  }
}

export default Cart;