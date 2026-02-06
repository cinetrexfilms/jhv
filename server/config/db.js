import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.resolve('server/database.db');

// Initialize Database
const db = new sqlite3.Database(DB_PATH);

// Promisify helper
const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

// Initialize Schema
const initDB = async () => {
  try {
    // Users
    await run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user',
      mobile TEXT,
      addresses TEXT, -- JSON
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Products
    await run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      price REAL,
      category TEXT,
      productType TEXT,
      countInStock INTEGER,
      isArchived INTEGER DEFAULT 0, -- Boolean 0/1
      image TEXT,
      sizes TEXT, -- JSON Array
      details TEXT, -- JSON Object
      uniquenessTag TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Orders
    await run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      conciergeCode TEXT UNIQUE,
      items TEXT, -- JSON
      totalAmount REAL,
      shippingAddress TEXT, -- JSON
      contactMethod TEXT,
      paymentStatus TEXT DEFAULT 'Pending',
      orderStatus TEXT DEFAULT 'PENDING_CONCIERGE',
      conversationStartedAt DATETIME,
      paymentLink TEXT,
      internalNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Cart
    await run(`CREATE TABLE IF NOT EXISTS carts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER UNIQUE,
      items TEXT, -- JSON
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Audit Logs
    await run(`CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT,
      performedBy INTEGER,
      targetResource TEXT,
      targetId TEXT,
      details TEXT, -- JSON
      ipAddress TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // System Settings
    await run(`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT -- JSON
    )`);

    // Payments
    await run(`CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId INTEGER,
      method TEXT,
      amount REAL,
      status TEXT,
      referenceId TEXT,
      recordedBy INTEGER,
      adminNote TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    console.log("SQLite Database Initialized at", DB_PATH);
  } catch (err) {
    console.error("Database Initialization Error:", err);
  }
};

export { db, run, get, all, initDB };