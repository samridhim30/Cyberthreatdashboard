import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // Matches your Vite development server port
    methods: ["GET", "POST"]
  }
});

const ATTACK_VECTORS = ['Brute Force (SSH)', 'SQL Injection', 'DDoS Flooding', 'Malware Beaconing'];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

// Generates a mock cyber attack event payload
const generateThreatEvent = () => ({
  id: crypto.randomUUID(),
  timestamp: new Date().toLocaleTimeString(),
  sourceIp: Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join('.'),
  vector: ATTACK_VECTORS[Math.floor(Math.random() * ATTACK_VECTORS.length)],
  severity: SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)]
});

io.on('connection', (socket) => {
  console.log(`[SOC Operator Connected]: ${socket.id}`);

  // Sends an initial batch of 4 logs immediately upon connection
  socket.emit('initial-logs', Array.from({ length: 4 }, generateThreatEvent));

  // Pumps a new threat log to the frontend every 3 seconds
  const interval = setInterval(() => {
    socket.emit('new-threat', generateThreatEvent());
  }, 3000);

  socket.on('disconnect', () => {
    console.log(`[SOC Operator Disconnected]: ${socket.id}`);
    clearInterval(interval);
  });
});

const PORT = 4000;
httpServer.listen(PORT, () => {
  console.log(`Security telemetry server running on http://localhost:${PORT}`);
});