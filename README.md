# Patel's Media — Content Creator & Promotional Agency Website

Full-stack web platform for a social media content creator and promotional video agency with role-based dashboards (**Admin**, **Team**, **User**), appointment booking, portfolio management, blog CMS, and email notifications.

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios, Lucide Icons
- **Backend**: Node.js, Express.js, JWT (`httpOnly` cookies), Bcrypt, Nodemailer
- **Database**: MongoDB (Railway)
- **Media Storage**: Cloudinary

## Running Locally

1. **Install dependencies** (if not already installed):
   ```bash
   npm run install:all
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your `MONGO_URI`, `CLOUDINARY_*`, `EMAIL_*`, and `JWT_*` values.
3. **Seed admin, default services & site settings**:
   ```bash
   npm run seed
   ```
4. **Start development servers** (in two terminals):
   ```bash
   npm run dev:server   # Backend on http://localhost:5000
   npm run dev:client   # Frontend on http://localhost:5173
   ```

## Production Build & Single-Server Run
```bash
npm run build
NODE_ENV=production npm start
```
When `NODE_ENV=production`, the Express server serves the built React app from `client/dist` alongside `/api/*`.
