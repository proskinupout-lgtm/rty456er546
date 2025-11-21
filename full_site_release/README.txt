
Fresh Lepestok — full site package
=================================

Contents:
- frontend/  - React frontend (Vite)
- backend/   - Express backend for handling orders and sending email
- backend/6873440802.jpg - product image (copied from uploaded file path: /mnt/data/6873440802.jpg)

Important notes:
- The frontend uses the image URL: /static/6873440802.jpg which the backend serves from /mnt/data when running as provided.
- Configure backend by editing backend/.env with real SMTP credentials.
- To run backend:
    cd backend
    npm install express nodemailer body-parser dotenv node-fetch
    node server.js

- To run frontend (simple Vite setup):
    cd frontend
    npm install
    npm run dev

- The backend endpoint is /api/sendOrderEmail and expects a JSON body: { "order": { ... } }

