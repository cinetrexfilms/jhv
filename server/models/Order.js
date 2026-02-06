import { run, get, all } from '../config/db.js';

class Order {
  constructor(data) {
    this._id = data.id;
    this.id = data.id;
    this.user = data.userId ? { _id: data.userId } : undefined; // Simplified population
    this.conciergeCode = data.conciergeCode;
    this.items = data.items ? JSON.parse(data.items) : [];
    this.totalAmount = data.totalAmount;
    this.shippingAddress = data.shippingAddress ? JSON.parse(data.shippingAddress) : {};
    this.contactMethod = data.contactMethod;
    this.paymentStatus = data.paymentStatus;
    this.orderStatus = data.orderStatus;
    this.paymentLink = data.paymentLink;
    this.internalNotes = data.internalNotes || '';
    this.createdAt = data.createdAt;
    
    // Virtuals / Derived
    this.statusHistory = []; // Not persisted in MVP SQLite schema for brevity, or stored in JSON text field if needed
    this.externalInteractions = []; 
  }

  static async findOne(query) {
    if (query.conciergeCode) {
      const row = await get('SELECT * FROM orders WHERE conciergeCode = ?', [query.conciergeCode]);
      if (!row) return null;
      return new Order(row);
    }
    return null;
  }

  static async findById(id) {
    const row = await get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!row) return null;
    return new Order(row);
  }

  static async find(query = {}) {
    let sql = 'SELECT * FROM orders ORDER BY createdAt DESC';
    let params = [];
    if (query.user) {
        sql = 'SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC';
        params = [query.user];
    }
    const rows = await all(sql, params);
    
    // Simulate populate('user') for Admin
    const populated = await Promise.all(rows.map(async (r) => {
        const o = new Order(r);
        if (r.userId) {
            const u = await get('SELECT id, fullName, email FROM users WHERE id = ?', [r.userId]);
            o.user = u ? { ...u, id: u.id, _id: u.id } : null;
        }
        return o;
    }));
    
    return populated;
  }

  async save() {
    if (this.id) {
      await run(
        `UPDATE orders SET orderStatus=?, paymentStatus=?, paymentLink=?, internalNotes=?, contactMethod=? WHERE id=?`,
        [this.orderStatus, this.paymentStatus, this.paymentLink, this.internalNotes, this.contactMethod, this.id]
      );
    } else {
      const result = await run(
        `INSERT INTO orders (userId, conciergeCode, items, totalAmount, shippingAddress, contactMethod, paymentStatus, orderStatus) VALUES (?,?,?,?,?,?,?,?)`,
        [
          this.user ? this.user._id || this.user : null,
          this.conciergeCode,
          JSON.stringify(this.items),
          this.totalAmount,
          JSON.stringify(this.shippingAddress),
          this.contactMethod,
          this.paymentStatus,
          this.orderStatus
        ]
      );
      this.id = result.lastID;
      this._id = result.lastID;
    }
    return this;
  }
}

export default Order;