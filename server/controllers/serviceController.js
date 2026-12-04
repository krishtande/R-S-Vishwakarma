import Service from '../models/Service.js';
import { isDbConnected } from '../config/db.js';
import {
  DEFAULT_SERVICES_SEED,
  getFallbackServices,
  addFallbackService,
  updateFallbackService,
  deleteFallbackService,
} from '../utils/serviceFallbackStore.js';

const ALLOWED_ICONS = new Set([
  'Sofa',
  'PenTool',
  'Building2',
  'Zap',
  'Palette',
  'Paintbrush',
  'Droplets',
  'Hammer',
  'GlassWater',
  'Blinds',
  'Wind',
  'Wrench',
]);

const sanitizeSlug = (title = '') =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `service-${Date.now()}`;

const sanitizeServicePayload = (body = {}, { partial = false } = {}) => {
  const payload = {};

  if (!partial || body.title !== undefined) {
    payload.title = typeof body.title === 'string' ? body.title.trim() : '';
  }
  if (!partial || body.shortDescription !== undefined) {
    payload.shortDescription =
      typeof body.shortDescription === 'string' ? body.shortDescription.trim() : '';
  }
  if (body.image !== undefined) {
    payload.image = typeof body.image === 'string' ? body.image.trim() : '';
  } else if (!partial) {
    payload.image = '';
  }
  if (body.iconName !== undefined) {
    payload.iconName = ALLOWED_ICONS.has(body.iconName) ? body.iconName : 'Sofa';
  } else if (!partial) {
    payload.iconName = 'Sofa';
  }
  if (body.quoteInterest !== undefined) {
    payload.quoteInterest =
      typeof body.quoteInterest === 'string' && body.quoteInterest.trim()
        ? body.quoteInterest.trim()
        : 'Interior Design';
  } else if (!partial) {
    payload.quoteInterest = 'Interior Design';
  }
  if (body.items !== undefined) {
    if (Array.isArray(body.items)) {
      payload.items = body.items
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim())
        .slice(0, 30);
    } else if (typeof body.items === 'string') {
      payload.items = body.items
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);
    } else {
      payload.items = [];
    }
  } else if (!partial) {
    payload.items = [];
  }
  if (body.featured !== undefined) {
    payload.featured = Boolean(body.featured);
  }
  if (body.order !== undefined && Number.isFinite(Number(body.order))) {
    payload.order = Number(body.order);
  }

  return payload;
};

// @desc    Get all services
// @route   GET /api/services
// @access  Public
export const getServices = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json({ success: true, data: getFallbackServices() });
    }

    let services = await Service.find({}).sort({ order: 1, createdAt: 1 });
    if (services.length === 0) {
      const seedDocs = DEFAULT_SERVICES_SEED.map(({ _id, ...rest }) => rest);
      services = await Service.insertMany(seedDocs);
    }

    return res.json({ success: true, data: services });
  } catch {
    return res.json({ success: true, data: getFallbackServices() });
  }
};

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Admin
export const createService = async (req, res) => {
  try {
    const payload = sanitizeServicePayload(req.body, { partial: false });
    if (!payload.title || !payload.shortDescription) {
      return res.status(400).json({
        success: false,
        message: 'Service title and description are required.',
      });
    }

    const customId = sanitizeSlug(payload.title);

    if (!isDbConnected()) {
      const existingList = getFallbackServices();
      const newService = addFallbackService({
        _id: `svc_${Date.now()}`,
        id: customId,
        ...payload,
        order: payload.order ?? existingList.length + 1,
        createdAt: new Date().toISOString(),
      });
      return res.status(201).json({ success: true, data: newService });
    }

    const count = await Service.countDocuments();
    const service = await Service.create({
      id: `${customId}-${Date.now().toString(36)}`,
      ...payload,
      order: payload.order ?? count + 1,
    });
    return res.status(201).json({ success: true, data: service });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
export const updateService = async (req, res) => {
  try {
    const payload = sanitizeServicePayload(req.body, { partial: true });
    if (payload.title !== undefined && !payload.title) {
      return res.status(400).json({
        success: false,
        message: 'Service title cannot be empty.',
      });
    }
    if (payload.shortDescription !== undefined && !payload.shortDescription) {
      return res.status(400).json({
        success: false,
        message: 'Service description cannot be empty.',
      });
    }

    if (!isDbConnected()) {
      const updated = updateFallbackService(req.params.id, payload);
      if (updated) {
        return res.json({ success: true, data: updated });
      }
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    let service = await Service.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).catch(() => null);

    if (!service) {
      service = await Service.findOneAndUpdate({ id: req.params.id }, payload, {
        new: true,
        runValidators: true,
      });
    }

    if (service) {
      return res.json({ success: true, data: service });
    }
    return res.status(404).json({ success: false, message: 'Service not found' });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
export const deleteService = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const deleted = deleteFallbackService(req.params.id);
      if (deleted) {
        return res.json({ success: true, message: 'Service removed' });
      }
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    let service = await Service.findById(req.params.id).catch(() => null);
    if (!service) {
      service = await Service.findOne({ id: req.params.id });
    }

    if (service) {
      await service.deleteOne();
      return res.json({ success: true, message: 'Service removed' });
    }
    return res.status(404).json({ success: false, message: 'Service not found' });
  } catch {
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};
