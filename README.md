# TinyLink 🔗

A modern, fast, and elegant URL shortener built with Next.js 16, PostgreSQL, and Prisma ORM.

## ✨ Features

- **Custom Short Codes**: Create memorable short links with custom alphanumeric codes (6-8 characters)
- **Auto-Generated Links**: Automatically generate random short codes if you prefer
- **Click Analytics**: Track click counts and last clicked timestamps for each link
- **Search & Filter**: Quickly find links by searching through short codes or original URLs
- **Sortable Dashboard**: Sort links by clicks, creation date, or last clicked date
- **One-Click Copy**: Copy short links to clipboard with visual feedback
- **Link Management**: Delete unwanted links with confirmation prompts
- **Detailed Stats**: View comprehensive analytics for each shortened link
- **Responsive UI**: Clean, modern interface that works seamlessly on all devices
- **Real-time Updates**: Instant dashboard updates using SWR for data fetching

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) with App Router
- **Language**: JavaScript
- **Database**: PostgreSQL
- **ORM**: [Prisma](https://www.prisma.io)
- **UI**: React 19 with Tailwind CSS 4
- **Data Fetching**: [SWR](https://swr.vercel.app) for efficient client-side caching
- **Icons**: [Lucide React](https://lucide.dev)
- **ID Generation**: [nanoid](https://github.com/ai/nanoid) for short code generation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher
- **PostgreSQL** database
- **npm**, **yarn**, **pnpm**, or **bun** package manager

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd tinylink
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory by copying from `.env.example`:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
# Database connection string
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# Base URL for your application (used for generating short links)
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

### 4. Set Up the Database

Run Prisma migrations to create the database schema:

```bash
npx prisma migrate dev --name init
```

This will create the necessary tables in your PostgreSQL database.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## 📊 Database Schema

The application uses a simple yet effective schema:

```prisma
model Link {
  id            String    @id @default(cuid())
  shortCode     String    @unique
  originalUrl   String
  clickCount    Int       @default(0)
  lastClickedAt DateTime?
  createdAt     DateTime  @default(now())

  @@index([shortCode])
}
```

## 🎯 API Endpoints

### Create Short Link

```
POST /api/links
Content-Type: application/json

{
  "url": "https://example.com",
  "shortCode": "mylink" // Optional: 6-8 alphanumeric characters
}
```

### Get All Links

```
GET /api/links
```

### Delete Link

```
DELETE /api/links/[code]
```

### Redirect Short Link

```
GET /[code]
```

Redirects to the original URL and increments click count.

### Health Check

```
GET /api/healthz
```

## 🎨 Features in Detail

### Custom Short Codes

- Must be 6-8 characters long
- Only alphanumeric characters (A-Z, a-z, 0-9)
- Validated on both client and server side
- Checks for uniqueness with helpful error messages

### Analytics Dashboard

- **Real-time Stats**: Displays click counts and timestamp data
- **Sortable Columns**: Click on column headers to sort by:
  - Number of clicks (ascending/descending)
  - Creation date
  - Last clicked timestamp
- **Search Functionality**: Filter links by short code or original URL
- **Visual Feedback**: Icons indicate sort direction and active sort field

### User Experience

- **Instant Feedback**: Success/error messages for all operations
- **Copy to Clipboard**: One-click copy with visual confirmation
- **Confirmation Dialogs**: Prevent accidental deletions
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Loading States**: Clear loading indicators for async operations

## 📁 Project Structure

```
tinylink/
├── prisma/
│   └── schema.prisma          # Database schema
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── links/        # Link CRUD API routes
│   │   │   └── healthz/      # Health check endpoint
│   │   ├── code/
│   │   │   └── [code]/       # Stats page for individual links
│   │   ├── [code]/           # Dynamic redirect route
│   │   ├── globals.css       # Global styles
│   │   ├── layout.js         # Root layout
│   │   └── page.jsx          # Main dashboard
│   └── lib/
│       ├── config.js         # Configuration (BASE_URL)
│       └── prisma.js         # Prisma client instance
├── .env                      # Environment variables (not in git)
├── .env.example              # Example environment variables
├── package.json              # Dependencies and scripts
└── jsconfig.json             # JavaScript configuration
```

## 🔧 Available Scripts

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run Prisma Studio (database GUI)
npx prisma studio

# Create a new migration
npx prisma migrate dev --name <migration-name>

# Reset database
npx prisma migrate reset
```

## 🌐 Deployment

### Deploy on Vercel

The easiest way to deploy this Next.js app is using the [Vercel Platform](https://vercel.com):

1. Push your code to GitHub
2. Import your repository on Vercel
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_BASE_URL`
4. Deploy!

Make sure to run Prisma migrations in production:

```bash
npx prisma migrate deploy
```

### Other Platforms

You can deploy to any platform that supports Next.js:

- **Railway**
- **Render**
- **Netlify**
- **AWS**
- **DigitalOcean**

Ensure you:
1. Set up your PostgreSQL database
2. Configure environment variables
3. Run Prisma migrations
4. Build and start the application

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org) by Vercel
- Database management by [Prisma](https://www.prisma.io)
- Icons from [Lucide](https://lucide.dev)
- Deployed on [Vercel](https://vercel.com)

---

Made with ❤️ by Kartikey
