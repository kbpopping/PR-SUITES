import express from "express";
import { createServer as createViteServer } from "vite";
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('local.db');

// Initialize DB tables
try {
  // Check if invoices_v2 references leads instead of leads_v2
  const invoicesTableInfo = db.prepare("PRAGMA foreign_key_list(invoices_v2)").all() as any[];
  const invoicesReferencesLeads = invoicesTableInfo.some(fk => fk.table === 'leads');
  
  if (invoicesReferencesLeads) {
    console.log("Migrating invoices_v2 to fix foreign key reference...");
    db.exec(`
      ALTER TABLE invoices_v2 RENAME TO invoices_old;
    `);
  }

  // Check if bookings references leads instead of leads_v2
  const bookingsTableInfo = db.prepare("PRAGMA foreign_key_list(bookings)").all() as any[];
  const bookingsReferencesLeads = bookingsTableInfo.some(fk => fk.table === 'leads');
  
  if (bookingsReferencesLeads) {
    console.log("Migrating bookings to fix foreign key reference...");
    db.exec(`
      ALTER TABLE bookings RENAME TO bookings_old;
    `);
  }
} catch (e) {
  console.error("Migration error:", e);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY
  );

  CREATE TABLE IF NOT EXISTS leads_v2 (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT,
    email TEXT,
    guestsCount TEXT,
    emergencyContactName TEXT,
    emergencyContactPhone TEXT,
    bookingType TEXT,
    apartment TEXT,
    rooms TEXT,
    duration INTEGER,
    startDate INTEGER,
    endDate INTEGER,
    paymentMethod TEXT,
    paymentType TEXT,
    pricePerDay TEXT,
    totalAmount TEXT,
    depositReceived TEXT,
    dateAdded TEXT,
    status TEXT DEFAULT 'Active'
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    leadId TEXT,
    guest TEXT,
    property TEXT,
    checkIn TEXT,
    checkOut TEXT,
    status TEXT,
    amount TEXT,
    paymentMethod TEXT,
    paymentStatus TEXT,
    pricePerDay REAL,
    deposit REAL,
    FOREIGN KEY(leadId) REFERENCES leads_v2(id)
  );

  CREATE TABLE IF NOT EXISTS invoices_v2 (
    id TEXT PRIMARY KEY,
    leadId TEXT,
    guestName TEXT,
    email TEXT,
    phone TEXT,
    apartment TEXT,
    rooms TEXT,
    checkIn TEXT,
    checkOut TEXT,
    duration INTEGER,
    pricePerDay REAL,
    subtotal REAL,
    discount REAL,
    vatRate REAL,
    vatAmount REAL,
    totalAmount REAL,
    amountPaid REAL,
    balanceDue REAL,
    status TEXT,
    dateCreated TEXT,
    FOREIGN KEY(leadId) REFERENCES leads_v2(id)
  );
`);

try {
  const oldInvoicesExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='invoices_old'").get();
  if (oldInvoicesExists) {
    console.log("Restoring data from invoices_old...");
    db.exec(`
      INSERT INTO invoices_v2 SELECT * FROM invoices_old;
      DROP TABLE invoices_old;
    `);
  }

  const oldBookingsExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='bookings_old'").get();
  if (oldBookingsExists) {
    console.log("Restoring data from bookings_old...");
    db.exec(`
      INSERT INTO bookings SELECT * FROM bookings_old;
      DROP TABLE bookings_old;
    `);
  }
} catch (e) {
  console.error("Data restore error:", e);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Leads
  app.get("/api/leads", (req, res) => {
    const leads = db.prepare("SELECT * FROM leads_v2 WHERE status != 'Archived' ORDER BY rowid DESC").all();
    res.json(leads);
  });

  app.post("/api/leads", (req, res) => {
    const lead = req.body;
    const stmt = db.prepare('INSERT INTO leads_v2 (id, name, phone, email, guestsCount, emergencyContactName, emergencyContactPhone, bookingType, apartment, rooms, duration, startDate, endDate, paymentMethod, paymentType, pricePerDay, totalAmount, depositReceived, dateAdded, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(lead.id, lead.name, lead.phone, lead.email, lead.guestsCount, lead.emergencyContactName, lead.emergencyContactPhone, lead.bookingType, lead.apartment, lead.rooms, lead.duration, lead.startDate, lead.endDate, lead.paymentMethod, lead.paymentType, lead.pricePerDay, lead.totalAmount, lead.depositReceived, lead.dateAdded, lead.status || 'Active');
    res.json({ success: true, lead });
  });

  app.put("/api/leads/:id", (req, res) => {
    const { id } = req.params;
    const lead = req.body;
    const stmt = db.prepare('UPDATE leads_v2 SET name=?, phone=?, email=?, guestsCount=?, emergencyContactName=?, emergencyContactPhone=?, bookingType=?, apartment=?, rooms=?, duration=?, startDate=?, endDate=?, paymentMethod=?, paymentType=?, pricePerDay=?, totalAmount=?, depositReceived=?, status=? WHERE id=?');
    stmt.run(lead.name, lead.phone, lead.email, lead.guestsCount, lead.emergencyContactName, lead.emergencyContactPhone, lead.bookingType, lead.apartment, lead.rooms, lead.duration, lead.startDate, lead.endDate, lead.paymentMethod, lead.paymentType, lead.pricePerDay, lead.totalAmount, lead.depositReceived, lead.status, id);
    res.json({ success: true });
  });

  app.delete("/api/leads/:id", (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM leads_v2 WHERE id=?');
    stmt.run(id);
    res.json({ success: true });
  });

  // Bookings
  app.get("/api/bookings", (req, res) => {
    const bookings = db.prepare("SELECT * FROM bookings WHERE status != 'Archived'").all();
    res.json(bookings);
  });

  app.post("/api/bookings", (req, res) => {
    const booking = req.body;
    const stmt = db.prepare('INSERT INTO bookings (id, leadId, guest, property, checkIn, checkOut, status, amount, paymentMethod, paymentStatus, pricePerDay, deposit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(booking.id, booking.leadId, booking.guest, booking.property, booking.checkIn, booking.checkOut, booking.status, booking.amount, booking.paymentMethod, booking.paymentStatus, booking.pricePerDay, booking.deposit);
    res.json({ success: true, booking });
  });

  app.put("/api/bookings/:id", (req, res) => {
    const { id } = req.params;
    const booking = req.body;
    const stmt = db.prepare('UPDATE bookings SET guest=?, property=?, checkIn=?, checkOut=?, status=?, amount=?, paymentMethod=?, paymentStatus=?, pricePerDay=?, deposit=? WHERE id=?');
    stmt.run(booking.guest, booking.property, booking.checkIn, booking.checkOut, booking.status, booking.amount, booking.paymentMethod, booking.paymentStatus, booking.pricePerDay, booking.deposit, id);
    res.json({ success: true });
  });

  app.delete("/api/bookings/:id", (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM bookings WHERE id=?');
    stmt.run(id);
    res.json({ success: true });
  });

  // Invoices
  app.get("/api/invoices", (req, res) => {
    const invoices = db.prepare("SELECT * FROM invoices_v2 WHERE status != 'Archived' ORDER BY rowid DESC").all();
    res.json(invoices);
  });

  app.post("/api/invoices", (req, res) => {
    const invoice = req.body;
    const stmt = db.prepare('INSERT INTO invoices_v2 (id, leadId, guestName, email, phone, apartment, rooms, checkIn, checkOut, duration, pricePerDay, subtotal, discount, vatRate, vatAmount, totalAmount, amountPaid, balanceDue, status, dateCreated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(invoice.id, invoice.leadId || null, invoice.guestName, invoice.email, invoice.phone, invoice.apartment, invoice.rooms, invoice.checkIn, invoice.checkOut, invoice.duration, invoice.pricePerDay, invoice.subtotal, invoice.discount, invoice.vatRate, invoice.vatAmount, invoice.totalAmount, invoice.amountPaid || 0, invoice.balanceDue || 0, invoice.status, invoice.dateCreated);
    res.json({ success: true, invoice });
  });

  app.put("/api/invoices/:id", (req, res) => {
    const { id } = req.params;
    const invoice = req.body;
    const stmt = db.prepare('UPDATE invoices_v2 SET leadId=?, guestName=?, email=?, phone=?, apartment=?, rooms=?, checkIn=?, checkOut=?, duration=?, pricePerDay=?, subtotal=?, discount=?, vatRate=?, vatAmount=?, totalAmount=?, amountPaid=?, balanceDue=?, status=?, dateCreated=? WHERE id=?');
    stmt.run(invoice.leadId || null, invoice.guestName, invoice.email, invoice.phone, invoice.apartment, invoice.rooms, invoice.checkIn, invoice.checkOut, invoice.duration, invoice.pricePerDay, invoice.subtotal, invoice.discount, invoice.vatRate, invoice.vatAmount, invoice.totalAmount, invoice.amountPaid || 0, invoice.balanceDue || 0, invoice.status, invoice.dateCreated, id);
    res.json({ success: true });
  });

  app.delete("/api/invoices/:id", (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM invoices_v2 WHERE id=?');
    stmt.run(id);
    res.json({ success: true });
  });

  // Email Notification
  app.post("/api/send-email", (req, res) => {
    const { to, subject, text } = req.body;
    console.log(`Sending email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text}`);
    // In a real app, integrate with Resend, SendGrid, etc.
    res.json({ success: true, message: 'Email sent successfully' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
