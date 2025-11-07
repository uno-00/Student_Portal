const mongoose = require('mongoose');

const studentNotificationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  notification: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notification',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['general', 'grade_release', 'registration', 'assignment', 'system', 'announcement']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  isEmailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  },
  actionTaken: {
    type: String,
    enum: ['none', 'viewed', 'clicked', 'responded'],
    default: 'none'
  },
  actionTakenAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Update readAt when isRead changes to true
studentNotificationSchema.pre('save', function(next) {
  if (this.isModified('isRead') && this.isRead && !this.readAt) {
    this.readAt = new Date();
  }
  next();
});

// Index for efficient queries
studentNotificationSchema.index({ student: 1, isRead: 1 });
studentNotificationSchema.index({ notification: 1 });
studentNotificationSchema.index({ createdAt: -1 });
studentNotificationSchema.index({ type: 1 });

module.exports = mongoose.model('StudentNotification', studentNotificationSchema);
