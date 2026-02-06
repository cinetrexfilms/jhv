import { run, get, all } from '../config/db.js';

class Product {
  constructor(data) {
    this._id = data.id;
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.price = data.price;
    this.category = data.category;
    this.productType = data.productType;
    this.countInStock = data.countInStock;
    this.isArchived = !!data.isArchived;
    this.image = data.image;
    this.sizes = data.sizes ? JSON.parse(data.sizes) : [];
    this.details = data.details ? JSON.parse(data.details) : {};
    this.uniquenessTag = data.uniquenessTag;
  }

  static async find(query = {}) {
    // Simplified: return all. Filtering happens in memory or add WHERE clauses
    // In controller: const products = await Product.find({})
    let sql = 'SELECT * FROM products ORDER BY createdAt DESC';
    if(query._id && query._id.$in) {
       // Support basic $in simulation for cart merge
       sql = `SELECT * FROM products WHERE id IN (${query._id.$in.join(',')})`; 
    }
    const rows = await all(sql);
    return rows.map(r => new Product(r));
  }

  static async findById(id) {
    const row = await get('SELECT * FROM products WHERE id = ?', [id]);
    if (!row) return null;
    return new Product(row);
  }

  static async findOneAndUpdate(filter, update, options) {
    // Specific implementation for stock allocation
    // filter: { _id, countInStock: { $gte: qty } }
    // update: { $inc: { countInStock: -qty } }
    
    const id = filter._id;
    const minStock = filter.countInStock && filter.countInStock.$gte ? filter.countInStock.$gte : 0;
    const decrement = update.$inc && update.$inc.countInStock ? update.$inc.countInStock : 0;

    // Transaction-like logic
    const product = await get('SELECT * FROM products WHERE id = ? AND countInStock >= ?', [id, minStock]);
    if (!product) return null;

    const newStock = product.countInStock + decrement;
    await run('UPDATE products SET countInStock = ? WHERE id = ?', [newStock, id]);
    
    return new Product({ ...product, countInStock: newStock });
  }
  
  static async findByIdAndUpdate(id, update) {
      // Handle simple updates
      const current = await this.findById(id);
      if(!current) return null;
      
      let newStock = current.countInStock;
      let newArchived = current.isArchived ? 1 : 0;
      
      if (update.$inc && update.$inc.countInStock) {
          newStock += update.$inc.countInStock;
      }
      if (update.countInStock !== undefined) newStock = update.countInStock;
      if (update.isArchived !== undefined) newArchived = update.isArchived ? 1 : 0;
      
      // Handle simple object merge for other fields (Admin Update)
      const title = update.title || current.title;
      // ... (simplified for critical paths)
      
      await run('UPDATE products SET countInStock = ?, isArchived = ? WHERE id = ?', [newStock, newArchived, id]);
      return this.findById(id);
  }

  async save() {
    // Update existing or Insert new
    if (this.id) {
      await run(
        `UPDATE products SET title=?, description=?, price=?, category=?, productType=?, countInStock=?, isArchived=?, image=?, sizes=?, details=?, uniquenessTag=? WHERE id=?`,
        [
          this.title, this.description, this.price, this.category, this.productType, 
          this.countInStock, this.isArchived ? 1 : 0, this.image, 
          JSON.stringify(this.sizes), JSON.stringify(this.details), this.uniquenessTag, 
          this.id
        ]
      );
      return this;
    } else {
      const result = await run(
        `INSERT INTO products (title, description, price, category, productType, countInStock, isArchived, image, sizes, details, uniquenessTag) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [
          this.title, this.description, this.price, this.category, this.productType, 
          this.countInStock, this.isArchived ? 1 : 0, this.image, 
          JSON.stringify(this.sizes), JSON.stringify(this.details), this.uniquenessTag
        ]
      );
      this.id = result.lastID;
      this._id = result.lastID;
      return this;
    }
  }

  async deleteOne() {
    await run('DELETE FROM products WHERE id = ?', [this.id]);
  }
}

export default Product;