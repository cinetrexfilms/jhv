import { run, get, all } from '../config/db.js';
import bcrypt from 'bcryptjs';

class User {
  constructor(data) {
    this._id = data.id; // Map id to _id for frontend compatibility
    this.id = data.id;
    this.fullName = data.fullName;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role;
    this.mobile = data.mobile;
    this.addresses = data.addresses ? JSON.parse(data.addresses) : [];
  }

  static async findOne(query) {
    if (query.email) {
      const row = await get('SELECT * FROM users WHERE email = ?', [query.email]);
      if (!row) return null;
      return new User(row);
    }
    if (query.role) {
       // Mock for check if admin exists
       const row = await get('SELECT * FROM users WHERE role = ?', [query.role]);
       if (!row) return null;
       return new User(row);
    }
    return null;
  }

  static async findById(id) {
    const row = await get('SELECT * FROM users WHERE id = ?', [id]);
    if (!row) return null;
    return new User(row);
  }

  static async find(query = {}) {
    // Basic select all
    const rows = await all('SELECT * FROM users ORDER BY createdAt DESC');
    return rows.map(r => new User(r));
  }

  static async create(data) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(data.password, salt);
    
    const result = await run(
      'INSERT INTO users (fullName, email, password, role, mobile, addresses) VALUES (?,?,?,?,?,?)',
      [data.fullName, data.email, hashed, data.role || 'user', data.mobile, JSON.stringify(data.addresses || [])]
    );
    
    return new User({ ...data, id: result.lastID, password: hashed });
  }

  async matchPassword(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  }
  
  // Method to support .select('-password') chaining simulation if needed by controller
  // Since we don't chain, we handle stripping in controller or DTO
}

export default User;