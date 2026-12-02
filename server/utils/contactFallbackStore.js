import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { mockMessages } from './mockStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const MESSAGES_FILE = path.join(DATA_DIR, 'contact-messages.json');

let initialized = false;

const loadFromDisk = () => {
  if (initialized) return;
  initialized = true;

  try {
    if (!fs.existsSync(MESSAGES_FILE)) return;
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    if (!raw.trim()) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      mockMessages.splice(0, mockMessages.length, ...parsed);
    }
  } catch (err) {
    console.warn('[Contact Store] Failed to read saved messages:', err.message);
  }
};

const saveToDisk = () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(mockMessages, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Contact Store] Failed to persist messages to disk:', err.message);
  }
};

export const getFallbackMessages = () => {
  loadFromDisk();
  return mockMessages;
};

export const addFallbackMessage = (entry) => {
  loadFromDisk();
  mockMessages.unshift(entry);
  saveToDisk();
  return entry;
};

export const updateFallbackMessage = (id, updates) => {
  loadFromDisk();
  const msg = mockMessages.find((m) => m._id === id);
  if (!msg) return null;

  if (updates.isRead !== undefined) msg.isRead = updates.isRead;
  if (updates.status !== undefined) msg.status = updates.status;
  saveToDisk();
  return msg;
};

export const deleteFallbackMessage = (id) => {
  loadFromDisk();
  const idx = mockMessages.findIndex((m) => m._id === id);
  if (idx === -1) return false;

  mockMessages.splice(idx, 1);
  saveToDisk();
  return true;
};
