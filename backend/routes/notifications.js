const express = require('express');
const Notification = require('../models/Notification');
const StudentNotification = require('../models/StudentNotification');
const Student = require('../models/Student');
const { protect, adminOnly, approvedStudentOnly } = require('../middleware/auth');
const { validateNotification } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get notifications (admin: all, student: own)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    
    if (req.userType === 'admin') {
      // Admin gets all notifications
      let query = {};
      
      if (status) query.status = status;
      if (type) query.type = type;

      const notifications = await Notification.find(query)
        .populate('sentBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await Notification.countDocuments(query);

      res.json({
        success: true,
        count: notifications.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        data: notifications
      });
    } else {
      // Student gets their own notifications
      let query = { student: req.user._id };
      
      if (req.query.isRead !== undefined) {
        query.isRead = req.query.isRead === 'true';
      }
      if (type) query.type = type;

      const notifications = await StudentNotification.find(query)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await StudentNotification.countDocuments(query);

      res.json({
        success: true,
        count: notifications.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        data: notifications
      });
    }
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notifications'
    });
  }
});

// @route   GET /api/notifications/:id
// @desc    Get single notification
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    let notification;
    
    if (req.userType === 'admin') {
      notification = await Notification.findById(req.params.id)
        .populate('sentBy', 'firstName lastName email');
    } else {
      notification = await StudentNotification.findById(req.params.id);
      
      // Check if student owns this notification
      if (notification && notification.student.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Get notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notification'
    });
  }
});

// @route   POST /api/notifications
// @desc    Create notification (admin only)
// @access  Private/Admin
router.post('/', protect, adminOnly, validateNotification, async (req, res) => {
  try {
    const notificationData = {
      ...req.body,
      sentBy: req.user._id
    };

    const notification = await Notification.create(notificationData);

    // If sending immediately, create student notifications
    if (notification.status === 'sent' || notification.status === 'scheduled') {
      await createStudentNotifications(notification);
    }

    const populatedNotification = await Notification.findById(notification._id)
      .populate('sentBy', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: populatedNotification
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating notification'
    });
  }
});

// @route   PUT /api/notifications/:id
// @desc    Update notification (admin only)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, validateNotification, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Update notification
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        notification[key] = req.body[key];
      }
    });

    await notification.save();

    const updatedNotification = await Notification.findById(notification._id)
      .populate('sentBy', 'firstName lastName email');

    res.json({
      success: true,
      message: 'Notification updated successfully',
      data: updatedNotification
    });
  } catch (error) {
    console.error('Update notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating notification'
    });
  }
});

// @route   PUT /api/notifications/:id/send
// @desc    Send notification (admin only)
// @access  Private/Admin
router.put('/:id/send', protect, adminOnly, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    if (notification.status === 'sent') {
      return res.status(400).json({
        success: false,
        message: 'Notification is already sent'
      });
    }

    notification.status = 'sent';
    notification.sentDate = new Date();
    await notification.save();

    // Create student notifications
    await createStudentNotifications(notification);

    res.json({
      success: true,
      message: 'Notification sent successfully',
      data: notification
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending notification'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read (student only)
// @access  Private/Student
router.put('/:id/read', protect, approvedStudentOnly, async (req, res) => {
  try {
    const notification = await StudentNotification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if student owns this notification
    if (notification.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating notification'
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification (admin only)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Also delete related student notifications
    await StudentNotification.deleteMany({ notification: notification._id });
    await Notification.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting notification'
    });
  }
});

// @route   GET /api/notifications/stats/overview
// @desc    Get notification statistics (admin only)
// @access  Private/Admin
router.get('/stats/overview', protect, adminOnly, async (req, res) => {
  try {
    const totalNotifications = await Notification.countDocuments();
    const sentNotifications = await Notification.countDocuments({ status: 'sent' });
    const draftNotifications = await Notification.countDocuments({ status: 'draft' });
    
    // Total read count
    const totalRead = await StudentNotification.countDocuments({ isRead: true });
    const totalSent = await StudentNotification.countDocuments();
    
    const readRate = totalSent > 0 ? Math.round((totalRead / totalSent) * 100) : 0;

    res.json({
      success: true,
      data: {
        total: totalNotifications,
        sent: sentNotifications,
        draft: draftNotifications,
        totalRecipients: totalSent,
        totalRead,
        readRate: `${readRate}%`
      }
    });
  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notification statistics'
    });
  }
});

// Helper function to create student notifications
async function createStudentNotifications(notification) {
  try {
    let students = [];
    
    // Get students based on recipient type
    switch (notification.recipients) {
      case 'all_students':
        students = await Student.find({ status: 'approved', isActive: true });
        break;
      case 'approved_students':
        students = await Student.find({ status: 'approved', isActive: true });
        break;
      case 'pending_students':
        students = await Student.find({ status: 'pending', isActive: true });
        break;
      case 'specific_students':
        if (notification.specificRecipients && notification.specificRecipients.length > 0) {
          students = await Student.find({ 
            _id: { $in: notification.specificRecipients },
            isActive: true 
          });
        }
        break;
    }

    // Create student notifications
    const studentNotifications = students.map(student => ({
      student: student._id,
      notification: notification._id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority
    }));

    if (studentNotifications.length > 0) {
      await StudentNotification.insertMany(studentNotifications);
      
      // Update notification stats
      notification.totalRecipients = students.length;
      await notification.save();
    }
  } catch (error) {
    console.error('Error creating student notifications:', error);
  }
}

module.exports = router;
