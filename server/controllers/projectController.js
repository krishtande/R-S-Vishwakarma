import Project from '../models/Project.js';
import { isDbConnected } from '../config/db.js';
import {
  getFallbackProjects,
  addFallbackProject,
  updateFallbackProject,
  deleteFallbackProject,
} from '../utils/projectFallbackStore.js';

const ALLOWED_CATEGORIES = new Set([
  'Residential',
  'Commercial',
  'Office',
  'Hotels',
  'Luxury Villas',
]);

const sanitizeProjectPayload = (body = {}, { partial = false } = {}) => {
  const payload = {};

  if (!partial || body.title !== undefined) {
    payload.title = typeof body.title === 'string' ? body.title.trim() : '';
  }
  if (!partial || body.description !== undefined) {
    payload.description = typeof body.description === 'string' ? body.description.trim() : '';
  }
  if (body.category !== undefined) {
    payload.category = ALLOWED_CATEGORIES.has(body.category) ? body.category : 'Residential';
  } else if (!partial) {
    payload.category = 'Residential';
  }
  if (body.clientName !== undefined) {
    payload.clientName = typeof body.clientName === 'string' ? body.clientName.trim() : '';
  }
  if (body.location !== undefined) {
    payload.location = typeof body.location === 'string' ? body.location.trim() : '';
  }
  if (body.images !== undefined) {
    payload.images = Array.isArray(body.images)
      ? body.images.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim()).slice(0, 20)
      : [];
  } else if (!partial) {
    payload.images = [];
  }
  if (body.featured !== undefined) {
    payload.featured = Boolean(body.featured);
  }
  if (body.completionDate !== undefined && body.completionDate) {
    payload.completionDate = body.completionDate;
  }

  return payload;
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
export const getProjects = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json({ success: true, data: getFallbackProjects() });
    }
    const projects = await Project.find({}).sort({ createdAt: -1 });
    return res.json({ success: true, data: projects });
  } catch {
    return res.json({ success: true, data: getFallbackProjects() });
  }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private/Admin
export const createProject = async (req, res) => {
  try {
    const payload = sanitizeProjectPayload(req.body, { partial: false });
    if (!payload.title || !payload.description) {
      return res.status(400).json({
        success: false,
        message: 'Project title and description are required.',
      });
    }

    if (!isDbConnected()) {
      const newProj = addFallbackProject({
        _id: 'proj_' + Date.now(),
        ...payload,
        createdAt: new Date().toISOString(),
      });
      return res.status(201).json({ success: true, data: newProj });
    }

    const project = await Project.create(payload);
    return res.status(201).json({ success: true, data: project });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private/Admin
export const deleteProject = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const deleted = deleteFallbackProject(req.params.id);
      if (deleted) {
        return res.json({ success: true, message: 'Project removed' });
      }
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const project = await Project.findById(req.params.id);
    if (project) {
      await project.deleteOne();
      return res.json({ success: true, message: 'Project removed' });
    }
    return res.status(404).json({ success: false, message: 'Project not found' });
  } catch {
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private/Admin
export const updateProject = async (req, res) => {
  try {
    const payload = sanitizeProjectPayload(req.body, { partial: true });
    if (payload.title !== undefined && !payload.title) {
      return res.status(400).json({ success: false, message: 'Project title cannot be empty.' });
    }
    if (payload.description !== undefined && !payload.description) {
      return res.status(400).json({ success: false, message: 'Project description cannot be empty.' });
    }

    if (!isDbConnected()) {
      const updated = updateFallbackProject(req.params.id, payload);
      if (updated) {
        return res.json({ success: true, data: updated });
      }
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const project = await Project.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (project) {
      return res.json({ success: true, data: project });
    }
    return res.status(404).json({ success: false, message: 'Project not found' });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || 'Server Error' });
  }
};
