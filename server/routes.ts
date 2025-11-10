import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import cloudinary from "./config/cloudinary";
import { User } from "./models/User";
import { Message } from "./models/Message";
import { authMiddleware, type AuthRequest } from "./middleware/auth";
import { connectDatabase } from "./config/database";

const upload = multer({ storage: multer.memoryStorage() });

interface WebSocketClient extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

export async function registerRoutes(app: Express): Promise<Server> {
  await connectDatabase();

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;

      const existingUser = await User.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        username,
        email,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '7d' });

      res.json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          isOnline: user.isOnline,
          lastSeen: user.lastSeen,
        },
        token,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: '7d' });

      res.json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          isOnline: user.isOnline,
          lastSeen: user.lastSeen,
        },
        token,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/users', authMiddleware, async (req: AuthRequest, res) => {
    try {
      const users = await User.find({ _id: { $ne: req.userId } }).select('-password');

      const usersWithUnread = await Promise.all(
        users.map(async (user) => {
          const unreadCount = await Message.countDocuments({
            senderId: user._id,
            receiverId: req.userId,
            readBy: { $ne: req.userId },
          });

          return {
            id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            isOnline: user.isOnline,
            lastSeen: user.lastSeen,
            unreadCount,
          };
        })
      );

      res.json(usersWithUnread);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/messages/:userId', authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;

      const messages = await Message.find({
        $or: [
          { senderId: req.userId, receiverId: userId },
          { senderId: userId, receiverId: req.userId },
        ],
      }).sort({ timestamp: 1 });

      const formattedMessages = messages.map(msg => ({
        id: msg._id,
        senderId: msg.senderId,
        receiverId: msg.receiverId,
        roomId: msg.roomId,
        messageType: msg.messageType,
        content: msg.content,
        timestamp: msg.timestamp,
        isDeleted: msg.isDeleted,
        readBy: msg.readBy.map(id => id.toString()),
      }));

      res.json(formattedMessages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/messages', authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { receiverId, messageType, content, roomId } = req.body;

      const message = await Message.create({
        senderId: req.userId,
        receiverId,
        roomId,
        messageType,
        content,
      });

      res.json({
        id: message._id,
        senderId: message.senderId,
        receiverId: message.receiverId,
        roomId: message.roomId,
        messageType: message.messageType,
        content: message.content,
        timestamp: message.timestamp,
        isDeleted: message.isDeleted,
        readBy: message.readBy.map(id => id.toString()),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/messages/image', authMiddleware, upload.single('image'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No image provided' });
      }

      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'chat-images' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file!.buffer);
      });

      const imageUrl = (uploadResult as any).secure_url;

      const message = await Message.create({
        senderId: req.userId,
        receiverId: req.body.receiverId,
        messageType: 'image',
        content: imageUrl,
      });

      res.json({
        id: message._id,
        senderId: message.senderId,
        receiverId: message.receiverId,
        roomId: message.roomId,
        messageType: message.messageType,
        content: message.content,
        timestamp: message.timestamp,
        isDeleted: message.isDeleted,
        readBy: message.readBy.map(id => id.toString()),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/messages/:id', authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      const message = await Message.findById(id);
      if (!message) {
        return res.status(404).json({ error: 'Message not found' });
      }

      if (message.senderId.toString() !== req.userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      message.isDeleted = true;
      await message.save();

      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const clients = new Map<string, WebSocketClient>();

  wss.on('connection', async (ws: WebSocketClient, req) => {
    try {
      const url = new URL(req.url!, `http://${req.headers.host}`);
      const token = url.searchParams.get('token');

      if (!token) {
        ws.close(1008, 'Authentication required');
        return;
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      ws.userId = decoded.userId;
      ws.isAlive = true;

      clients.set(decoded.userId, ws);

      await User.findByIdAndUpdate(decoded.userId, { isOnline: true });

      broadcastPresence(decoded.userId, true);

      ws.on('pong', () => {
        ws.isAlive = true;
      });

      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString());

          if (message.type === 'message' && message.message) {
            const receiverWs = clients.get(message.message.receiverId);
            if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
              receiverWs.send(JSON.stringify({
                type: 'message',
                message: message.message,
              }));
            }
          } else if (message.type === 'image' && message.message) {
            const receiverWs = clients.get(message.message.receiverId);
            if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
              receiverWs.send(JSON.stringify({
                type: 'message',
                message: message.message,
              }));
            }
          } else if (message.type === 'typing') {
            const receiverWs = clients.get(message.receiverId);
            if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
              receiverWs.send(JSON.stringify({
                type: 'typing',
                senderId: message.senderId,
              }));
            }
          } else if (message.type === 'stopTyping') {
            const receiverWs = clients.get(message.receiverId);
            if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
              receiverWs.send(JSON.stringify({
                type: 'stopTyping',
                senderId: message.senderId,
              }));
            }
          } else if (message.type === 'deleteMessage') {
            const msg = await Message.findById(message.messageId);
            if (msg) {
              const receiverWs = clients.get(msg.receiverId?.toString());
              if (receiverWs && receiverWs.readyState === WebSocket.OPEN) {
                receiverWs.send(JSON.stringify({
                  type: 'deleteMessage',
                  messageId: message.messageId,
                }));
              }
            }
          } else if (message.type === 'messageRead') {
            const msg = await Message.findById(message.messageId);
            if (msg && !msg.readBy.includes(message.readerId)) {
              msg.readBy.push(message.readerId);
              await msg.save();

              const senderWs = clients.get(msg.senderId.toString());
              if (senderWs && senderWs.readyState === WebSocket.OPEN) {
                senderWs.send(JSON.stringify({
                  type: 'messageRead',
                  messageId: message.messageId,
                  readerId: message.readerId,
                }));
              }
            }
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      });

      ws.on('close', async () => {
        if (ws.userId) {
          clients.delete(ws.userId);
          await User.findByIdAndUpdate(ws.userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
          broadcastPresence(ws.userId, false);
        }
      });
    } catch (error) {
      console.error('WebSocket connection error:', error);
      ws.close(1011, 'Internal error');
    }
  });

  const interval = setInterval(() => {
    wss.clients.forEach((ws: WebSocket) => {
      const client = ws as WebSocketClient;
      if (client.isAlive === false) {
        return client.terminate();
      }
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  function broadcastPresence(userId: string, isOnline: boolean) {
    const presenceMessage = JSON.stringify({
      type: 'presence',
      userId,
      isOnline,
    });

    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(presenceMessage);
      }
    });
  }

  return httpServer;
}
