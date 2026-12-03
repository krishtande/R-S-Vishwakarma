import ContactMessage from '../models/ContactMessage.js';
import { isDbConnected } from '../config/db.js';
import { validateContactPayload } from '../utils/contactValidation.js';
import { sendContactEmailNotification } from '../utils/sendEmail.js';
import {
  getFallbackMessages,
  addFallbackMessage,
  updateFallbackMessage,
  deleteFallbackMessage,
} from '../utils/contactFallbackStore.js';

// @desc    Submit a contact message
// @route   POST /api/messages (and /api/contact)
// @access  Public
export const submitMessage = async (req, res) => {
  try {
    const forceType = req.baseUrl === '/api/quotes' ? 'Quote' : undefined;
    const { isValid, errors, sanitized } = validateContactPayload(req.body, {
      forceType,
    });

    if (!isValid) {
      const firstError =
        Object.values(errors)[0] ||
        'Please complete all required fields accurately.';
      return res.status(400).json({
        success: false,
        message: firstError,
        errors,
      });
    }

    let savedRecord;

    if (!isDbConnected()) {
      savedRecord = addFallbackMessage({
        _id: 'msg_' + Date.now(),
        ...sanitized,
        status: 'Pending',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    } else {
      savedRecord = await ContactMessage.create(sanitized);
    }

    const emailResult = await sendContactEmailNotification(sanitized);

    const successMessage =
      sanitized.type === 'Quote'
        ? 'Thank you! Your free quote request has been saved and our team will contact you with an estimate soon.'
        : 'Thank you! Your message has been received and our team will contact you soon.';

    return res.status(201).json({
      success: true,
      message: successMessage,
      emailSent: emailResult.sent,
      emailStatus: emailResult.status,
      data: savedRecord,
    });
  } catch (error) {
    console.error('[Contact Submit Error]:', error.message);
    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to save your message. Please try again.',
    });
  }
};

// @desc    Get all contact messages
// @route   GET /api/messages
// @access  Private/Admin
export const getMessages = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json({ success: true, data: getFallbackMessages() });
    }
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    return res.json({ success: true, data: messages });
  } catch (error) {
    return res.json({ success: true, data: getFallbackMessages() });
  }
};

// @desc    Update message status (read/unread/status)
// @route   PUT /api/messages/:id
// @access  Private/Admin
export const updateMessageStatus = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const updated = updateFallbackMessage(req.params.id, {
        isRead: req.body.isRead,
        status: req.body.status,
      });
      if (updated) {
        return res.json({ success: true, data: updated });
      }
      return res
        .status(404)
        .json({ success: false, message: 'Message not found' });
    }

    const message = await ContactMessage.findById(req.params.id);
    if (message) {
      if (req.body.isRead !== undefined) message.isRead = req.body.isRead;
      if (req.body.status !== undefined) message.status = req.body.status;
      const updatedMessage = await message.save();
      return res.json({ success: true, data: updatedMessage });
    }
    return res
      .status(404)
      .json({ success: false, message: 'Message not found' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Delete a message
// @route   DELETE /api/messages/:id
// @access  Private/Admin
export const deleteMessage = async (req, res) => {
  try {
    if (!isDbConnected()) {
      const removed = deleteFallbackMessage(req.params.id);
      if (removed) {
        return res.json({ success: true, message: 'Message removed' });
      }
      return res
        .status(404)
        .json({ success: false, message: 'Message not found' });
    }

    const message = await ContactMessage.findById(req.params.id);
    if (message) {
      await message.deleteOne();
      return res.json({ success: true, message: 'Message removed' });
    }
    return res
      .status(404)
      .json({ success: false, message: 'Message not found' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};
