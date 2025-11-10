# ChatApp - Real-Time Messaging Application

A full-stack real-time messaging application built with React, Express, MongoDB, and WebSockets. Features include text and image messaging, presence tracking, typing indicators, read receipts, and more.

## Features

- ✅ User registration and authentication with JWT
- ✅ Real-time one-to-one messaging
- ✅ Image upload and sharing via Cloudinary
- ✅ Online/offline presence tracking
- ✅ Typing indicators
- ✅ Message read receipts
- ✅ Message deletion (soft delete)
- ✅ Unread message counts
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Beautiful UI with Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Wouter for routing
- TanStack Query for data fetching
- WebSocket client for real-time communication
- Tailwind CSS for styling
- Shadcn UI components

### Backend
- Node.js with Express
- MongoDB with Mongoose ODM
- WebSocket server (ws package)
- JWT authentication
- Multer for file uploads
- Cloudinary for image storage
- bcrypt for password hashing

## Prerequisites

- Node.js 18 or higher
- MongoDB (local or MongoDB Atlas)
- Cloudinary account (free tier available)

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
PORT=5000
```

### Getting Your Credentials

**MongoDB URI:**
- Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a new cluster
- Get your connection string from the "Connect" button
- Format: `mongodb+srv://username:password@cluster.mongodb.net/chatapp`

**JWT Secret:**
- Generate a secure random string:
  ```bash
  openssl rand -base64 32
  ```

**Cloudinary Credentials:**
- Sign up for free at [Cloudinary](https://cloudinary.com/)
- Find your credentials in the dashboard
- Copy Cloud Name, API Key, and API Secret

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Seed the database with demo users:
   ```bash
   tsx server/seed.ts
   ```

   This creates three demo accounts:
   - demo1@example.com / Password123
   - demo2@example.com / Password123
   - demo3@example.com / Password123

3. Start the development server:
   ```bash
   npm run dev
   ```

   The application will run on `http://localhost:5000`

## Demo Credentials

You can test the app using these pre-configured demo accounts:

| Email | Password |
|-------|----------|
| demo1@example.com | Password123 |
| demo2@example.com | Password123 |
| demo3@example.com | Password123 |

**Tip:** Open two browser windows (or one incognito window) and log in with different accounts to test real-time messaging!

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React contexts (Auth, Socket)
│   │   ├── pages/         # Page components (Login, Register, Chat)
│   │   └── lib/           # Utilities and query client
│   └── index.html
├── server/                 # Backend Express application
│   ├── models/            # Mongoose models
│   ├── middleware/        # Express middleware (auth)
│   ├── config/            # Configuration (database, cloudinary)
│   ├── routes.ts          # API routes and WebSocket server
│   └── seed.ts            # Database seed script
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Zod schemas and TypeScript types
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users` - Get all users with unread counts (authenticated)

### Messages
- `GET /api/messages/:userId` - Get chat history with a user (authenticated)
- `POST /api/messages` - Send text message (authenticated)
- `POST /api/messages/image` - Upload and send image (authenticated)
- `DELETE /api/messages/:id` - Delete message (authenticated)

## WebSocket Events

### Client → Server
- `message` - Send new message
- `image` - Send image message
- `typing` - User is typing
- `stopTyping` - User stopped typing
- `deleteMessage` - Delete a message
- `messageRead` - Mark message as read

### Server → Client
- `message` - New message received
- `typing` - User is typing
- `stopTyping` - User stopped typing
- `presence` - User online/offline status changed
- `deleteMessage` - Message was deleted
- `messageRead` - Message was read

## Development

### Run development server:
```bash
npm run dev
```

### Build for production:
```bash
npm run build
```

### Start production server:
```bash
npm start
```

### Seed demo users:
```bash
tsx server/seed.ts
```

## Deployment

### Backend (Render / Heroku)
1. Set environment variables in your hosting platform
2. Deploy the repository
3. The build command will compile both frontend and backend
4. Start command: `npm start`

### Frontend (Vercel)
The frontend is served by the Express server, so deploy the entire application together.

## Features in Detail

### Real-Time Messaging
Messages are delivered instantly via WebSocket connection. The app automatically reconnects if the connection is lost.

### Image Sharing
Upload images up to 10MB. Images are optimized and stored in Cloudinary CDN for fast delivery.

### Presence Tracking
See who's online in real-time. Last seen timestamps are shown for offline users.

### Typing Indicators
Know when someone is typing a message to you with live typing indicators.

### Read Receipts
Single check mark (✓) for delivered, double check marks (✓✓) for read.

### Message Deletion
Delete your own messages. They'll be removed for both sender and receiver.

### Responsive Design
Works beautifully on mobile, tablet, and desktop. Mobile users get a drawer-style sidebar.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
