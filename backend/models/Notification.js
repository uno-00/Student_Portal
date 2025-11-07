const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Type is required'],
    enum: ['general', 'grade_release', 'registration', 'assignment', 'system', 'announcement']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  recipients: {
    type: String,
    enum: ['all_students', 'specific_students', 'pending_students', 'approved_students'],
    default: 'all_students'
  },
  specificRecipients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sent', 'failed'],
    default: 'draft'
  },
  scheduledDate: {
    type: Date
  },
  sentDate: {
    type: Date
  },
  readCount: {
    type: Number,
    default: 0
  },
  totalRecipients: {
    type: Number,
    default: 0
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String
  }],
  metadata: {
    campaignId: String,
    tags: [String],
    expiresAt: Date
  }
}, {
  timestamps: true
});

// Update sentDate when status changes to 'sent'
notificationSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'sent' && !this.sentDate) {
    this.sentDate = new Date();
  }
  next();
});

// Index for efficient queries
notificationSchema.index({ sentBy: 1, status: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ sentDate: -1 });
notificationSchema.index({ recipients: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
