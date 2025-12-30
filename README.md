# ShareRoom

> Share instantly. No accounts. No limits.

A modern, real-time file and text sharing platform with temporary rooms and auto-expiring content.

![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)

## Features

- 🚀 **Instant Rooms** - Generate a 6-character code and start sharing
- ⏱️ **Auto-Expiring** - All messages and files auto-delete after 2 minutes
- 📁 **File Sharing** - Share images, videos, and documents
- 👥 **Real-time** - See who's online and receive messages instantly
- 🎨 **Glassmorphism UI** - Modern, dark, glassy design
- 📱 **Responsive** - Works on desktop and mobile

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: Vanilla CSS with CSS Variables
- **Backend**: Supabase (PostgreSQL + Realtime + Storage)
- **Animations**: Framer Motion + CSS Animations

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/ShareRoom.git
cd ShareRoom
npm install
```

### 2. Set Up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to **SQL Editor** and run the schema from `supabase/schema.sql`
4. Go to **Storage** and create a bucket called `shareroom-files` (make it public)
5. Copy your project URL and anon key from **Settings > API**

### 3. Configure Environment

Create a `.env` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Netlify

1. Push to GitHub
2. Import to [Netlify](https://netlify.com)
3. Add environment variables
4. Deploy!

## Supabase Setup Details

### Database Schema

Run `supabase/schema.sql` in your Supabase SQL Editor. This creates:

- `rooms` table - Stores room codes
- `messages` table - Stores messages with 2-minute expiry
- RLS policies for public access
- Realtime enabled for messages

### Storage Bucket

Create a bucket called `shareroom-files`:
1. Go to Storage in Supabase dashboard
2. Create new bucket: `shareroom-files`
3. Make it **public** (for file downloads)

### Auto-Deletion (Optional)

For server-side cleanup of expired messages, enable the `pg_cron` extension:

1. Go to Database > Extensions
2. Enable `pg_cron`
3. Run this SQL to schedule cleanup every minute:

```sql
SELECT cron.schedule('cleanup-expired', '* * * * *', 'SELECT cleanup_expired_messages()');
```

## Project Structure

```
ShareRoom/
├── src/
│   ├── components/
│   │   ├── common/        # Reusable components
│   │   ├── home/          # Homepage components
│   │   └── room/          # Chat room components
│   ├── pages/             # Page components
│   ├── lib/               # Supabase client
│   ├── services/          # API services
│   └── utils/             # Helper functions
├── supabase/
│   └── schema.sql         # Database schema
└── .env.example           # Environment template
```

## License

MIT
