import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { mockProjects } from './mockStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');

let initialized = false;

const loadFromDisk = () => {
  if (initialized) return;
  initialized = true;

  try {
    if (!fs.existsSync(PROJECTS_FILE)) return;
    const raw = fs.readFileSync(PROJECTS_FILE, 'utf8');
    if (!raw.trim()) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      mockProjects.splice(0, mockProjects.length, ...parsed);
    }
  } catch (err) {
    console.warn('[Project Store] Failed to read saved projects:', err.message);
  }
};

const saveToDisk = () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(mockProjects, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Project Store] Failed to persist projects to disk:', err.message);
  }
};

export const getFallbackProjects = () => {
  loadFromDisk();
  return mockProjects;
};

export const addFallbackProject = (entry) => {
  loadFromDisk();
  mockProjects.unshift(entry);
  saveToDisk();
  return entry;
};

export const updateFallbackProject = (id, updates) => {
  loadFromDisk();
  const idx = mockProjects.findIndex((p) => p._id === id);
  if (idx === -1) return null;

  mockProjects[idx] = { ...mockProjects[idx], ...updates, _id: mockProjects[idx]._id };
  saveToDisk();
  return mockProjects[idx];
};

export const deleteFallbackProject = (id) => {
  loadFromDisk();
  const idx = mockProjects.findIndex((p) => p._id === id);
  if (idx === -1) return false;

  mockProjects.splice(idx, 1);
  saveToDisk();
  return true;
};
