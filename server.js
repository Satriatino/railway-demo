const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Membaca Environment Variable / Secret dari Railway
const APP_NAME = process.env.APP_NAME || 'Demo PaaS Railway';
const APP_VERSION = process.env.APP_VERSION || 'v1.0';
const API_SECRET = process.env.API_SECRET || '';
const DATABASE_URL = process.env.DATABASE_URL || '';

// Lokasi Persistent Volume (opsional, diset di Railway ke /data)
const DATA_DIR = '/data';
const DATA_FILE = path.join(DATA_DIR, 'catatan.txt');

app.use(express.json());

// Endpoint Utama (/)
app.get('/', (req, res) => {
  console.log(`[INFO] Halaman utama diakses pada ${new Date().toISOString()}`);

  const secretStatus = API_SECRET ? 'Terpasang (Terenkripsi)' : 'Belum diset';
  const dbStatus = DATABASE_URL ? 'Terkonfigurasi (Internal URL ada)' : 'Belum diset';

  let savedNotes = 'Belum ada data di Persistent Volume (/data).';
  if (fs.existsSync(DATA_FILE)) {
    savedNotes = fs.readFileSync(DATA_FILE, 'utf8');
  }

  res.send(`
    <h2>${APP_NAME} — Versi ${APP_VERSION}</h2>
    <p>Status Aplikasi: <b>Running</b></p>
    <P>test</p>
    <ul>
      <li><b>Secret (API_SECRET):</b> ${secretStatus}</li>
      <li><b>Database (DATABASE_URL):</b> ${dbStatus}</li>
      <li><b>Port Container:</b> ${PORT}</li>
    </ul>
    <hr>
    <h3>Isi Persistent Volume (/data/catatan.txt)</h3>
    <pre>${savedNotes}</pre>
    <hr>
    <p>Endpoint uji coba: <a href="/health">/health</a> | <a href="/test-log">/test-log</a> | <a href="/save?pesan=Halo-Railway">/save?pesan=Halo-Railway</a></p>
  `);
});

// Endpoint Health Check (Anggota 2)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    version: APP_VERSION,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Endpoint Uji Live Logs (Anggota 4)
app.get('/test-log', (req, res) => {
  const waktu = new Date().toISOString();
  console.log(`[QA-TEST] Log uji coba berhasil dipicu pada ${waktu}`);
  console.warn(`[QA-WARN] Contoh log peringatan untuk demo monitoring pada ${waktu}`);
  res.json({ message: 'Log berhasil dikirim! Silakan cek tab Logs di Railway.', waktu });
});

// Endpoint Uji Persistent Volume (Anggota 3)
app.get('/save', (req, res) => {
  const pesan = req.query.pesan || 'Data uji coba';
  const baris = `[${new Date().toISOString()}] ${pesan}\n`;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.appendFileSync(DATA_FILE, baris, 'utf8');
    console.log(`[VOLUME] Berhasil menyimpan pesan: ${pesan}`);
    res.send(`Berhasil menyimpan ke ${DATA_FILE}: <b>${pesan}</b> <br><a href="/">Kembali ke Beranda</a>`);
  } catch (err) {
    console.error('[VOLUME-ERROR]', err.message);
    res.status(500).send(`Gagal menulis ke volume: ${err.message}`);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[START] ${APP_NAME} (${APP_VERSION}) berjalan di port ${PORT}`);
});
