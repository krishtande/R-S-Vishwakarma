import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const SERVICES_FILE = path.join(DATA_DIR, 'services.json');

export const DEFAULT_SERVICES_SEED = [
  {
    _id: 'svc_furniture-work',
    id: 'furniture-work',
    title: 'Furniture Work',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Bespoke solid-wood and modular furniture built to your exact room dimensions and finish.',
    quoteInterest: 'Custom Furniture',
    iconName: 'Sofa',
    items: [
      'Modular Kitchen',
      'Wardrobe',
      'TV Unit',
      'Office Furniture',
      'Sofa',
      'Bed',
      'Dining Table',
      'Reception Counter',
      'CNC Furniture',
      'Custom Furniture',
    ],
    featured: true,
    order: 1,
  },
  {
    _id: 'svc_interior-design',
    id: 'interior-design',
    title: 'Interior Design',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Complete space planning, 2D architectural drawings, and 3D design concepts before execution.',
    quoteInterest: 'Interior Design',
    iconName: 'PenTool',
    items: [
      '2D Planning',
      '3D Design',
      'Space Planning',
      'Material Selection',
      'Custom Interior',
      'Commercial Interior',
    ],
    featured: true,
    order: 2,
  },
  {
    _id: 'svc_construction',
    id: 'construction',
    title: 'Construction',
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'End-to-end civil construction, renovations, structural remodeling, and waterproofing.',
    quoteInterest: 'Interior Design',
    iconName: 'Building2',
    items: [
      'Residential',
      'Commercial',
      'Renovation',
      'Structural Work',
      'Civil Work',
      'Waterproofing',
    ],
    featured: true,
    order: 3,
  },
  {
    _id: 'svc_electrical',
    id: 'electrical',
    title: 'Electrical',
    image: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Safe concealed wiring, lighting layouts, panel setup, smart controls, and CCTV security.',
    quoteInterest: 'Interior Design',
    iconName: 'Zap',
    items: [
      'Complete Wiring',
      'Panel Installation',
      'Lighting Design',
      'Smart Home',
      'CCTV',
      'Fire Alarm',
    ],
    featured: false,
    order: 4,
  },
  {
    _id: 'svc_pop-gypsum',
    id: 'pop-gypsum',
    title: 'POP & Gypsum',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Architectural false ceilings, cove lighting channels, decorative moldings, and wall paneling.',
    quoteInterest: 'Interior Design',
    iconName: 'Palette',
    items: [
      'False Ceiling',
      'Cove Lighting',
      'Designer Ceiling',
      'Wall Panel',
      'Decorative Moulding',
    ],
    featured: false,
    order: 5,
  },
  {
    _id: 'svc_painting',
    id: 'painting',
    title: 'Painting & Polishing',
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Luxury PU coatings, Duco spray finishes, texture paints, and natural hand-rubbed wood polish.',
    quoteInterest: 'Interior Design',
    iconName: 'Paintbrush',
    items: [
      'Texture Paint',
      'PU Polish',
      'Duco Finish',
      'Wall Paint',
      'Wood Polish',
    ],
    featured: false,
    order: 6,
  },
  {
    _id: 'svc_plumbing',
    id: 'plumbing',
    title: 'Plumbing',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Modern kitchen and bathroom pipeline execution, CP sanitary fittings, and drainage work.',
    quoteInterest: 'Interior Design',
    iconName: 'Droplets',
    items: ['Bathroom', 'Kitchen', 'CP Fittings', 'Drainage', 'Water Line'],
    featured: false,
    order: 7,
  },
  {
    _id: 'svc_fabrication',
    id: 'fabrication',
    title: 'Fabrication',
    image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Custom Mild Steel (MS) and Stainless Steel (SS) architectural gates, railings, and pergolas.',
    quoteInterest: 'Custom Furniture',
    iconName: 'Hammer',
    items: ['MS Work', 'SS Work', 'Railing', 'Gate', 'Pergola'],
    featured: false,
    order: 8,
  },
  {
    _id: 'svc_glass-work',
    id: 'glass-work',
    title: 'Glass Work',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Toughened architectural glass doors, frameless shower enclosures, and office partitions.',
    quoteInterest: 'Interior Design',
    iconName: 'GlassWater',
    items: [
      'Toughened Glass',
      'Shower Partition',
      'Glass Door',
      'Office Partition',
    ],
    featured: false,
    order: 9,
  },
  {
    _id: 'svc_curtain',
    id: 'curtain',
    title: 'Curtain & Blinds',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Custom window drapery, wooden and roller blinds, and motorized smart curtain track systems.',
    quoteInterest: 'Interior Design',
    iconName: 'Blinds',
    items: ['Curtain Design', 'Blind', 'Motorized Curtain'],
    featured: false,
    order: 10,
  },
  {
    _id: 'svc_ac-work',
    id: 'ac-work',
    title: 'AC & HVAC Work',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
    shortDescription:
      'Concealed copper piping, split/VRV air conditioning setup, and false-ceiling ducting.',
    quoteInterest: 'Interior Design',
    iconName: 'Wind',
    items: ['Copper Piping', 'Installation', 'VRV', 'Ducting'],
    featured: false,
    order: 11,
  },
];

let servicesCache = [...DEFAULT_SERVICES_SEED];
let initialized = false;

const loadFromDisk = () => {
  if (initialized) return;
  initialized = true;

  try {
    if (!fs.existsSync(SERVICES_FILE)) return;
    const raw = fs.readFileSync(SERVICES_FILE, 'utf8');
    if (!raw.trim()) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      servicesCache = parsed;
    }
  } catch (err) {
    console.warn('[Service Store] Failed to read saved services:', err.message);
  }
};

const saveToDisk = () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(SERVICES_FILE, JSON.stringify(servicesCache, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Service Store] Failed to persist services to disk:', err.message);
  }
};

export const getFallbackServices = () => {
  loadFromDisk();
  return [...servicesCache].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
};

export const addFallbackService = (entry) => {
  loadFromDisk();
  servicesCache.push(entry);
  saveToDisk();
  return entry;
};

export const updateFallbackService = (id, updates) => {
  loadFromDisk();
  const idx = servicesCache.findIndex((s) => s._id === id || s.id === id);
  if (idx === -1) return null;

  servicesCache[idx] = {
    ...servicesCache[idx],
    ...updates,
    _id: servicesCache[idx]._id,
  };
  saveToDisk();
  return servicesCache[idx];
};

export const deleteFallbackService = (id) => {
  loadFromDisk();
  const idx = servicesCache.findIndex((s) => s._id === id || s.id === id);
  if (idx === -1) return false;

  servicesCache.splice(idx, 1);
  saveToDisk();
  return true;
};
