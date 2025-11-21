// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
app.use(bodyParser.json({ limit: '5mb' }));

// serve static files (image)
app.use('/static', express.static('/mnt/data'));

const ORDERS_FILE = path.join(__dirname, 'orders.json');

function saveOrder(order) {
  let arr = [];
  try {
    if (fs.existsSync(ORDERS_FILE)) {
      arr = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8') || '[]');
    }
  } catch (e) {}
  arr.unshift(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 465,
  secure: (process.env.SMTP_SECURE === 'true'),
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

app.post('/api/sendOrderEmail', async (req, res) => {
  try {
    const order = req.body.order;
    if (!order) return res.status(400).json({ ok: false });

    saveOrder(order);

    const itemsText = (order.items || []).map(i => {
      const title = i.title || i.productTitle || i.productId;
      return `${title} x${i.qty || 1}`;
    }).join(', ');

    const html = `
      <h2>Новый заказ</h2>
      <p>ID: ${order.id}</p>
      <p>Тел: ${order.customer?.phone}</p>
      <p>Адрес: ${order.customer?.street}, кв. ${order.customer?.apartment}</p>
      <p>Товары: ${itemsText}</p>
      <p>Оплата: перевод на 89080201966</p>
    `;

    const imagePath = '/mnt/data/6873440802.jpg';
    const attachments = [];
    if (fs.existsSync(imagePath)) {
      attachments.push({ filename: 'lepestok.jpg', path: imagePath });
    }

    transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.MAIL_TO,
      subject: `Новый заказ ${order.id}`,
      html,
      attachments
    });

    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      const tgText = `Новый заказ ${order.id}\nТелефон: ${order.customer?.phone}\n${order.customer?.street || '-'}, кв. ${order.customer?.apartment || '-'}\nТовары: ${itemsText}\nОплата: перевод на 89080201966`;
      fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: tgText })
      }).catch(()=>{});
    }

    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false });
  }
});

app.get('/health', (req, res) => res.send('ok'));
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log('Running on ' + PORT));
