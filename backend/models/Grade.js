const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    enum: ['1st Sem'],
    default: '1st Sem'
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [2020, 'Year must be 2020 or later']
  },
  grades: {
    prelim: {
      type: Number,
      min: [0, 'Grade cannot be negative'],
      max: [100, 'Grade cannot exceed 100']
    },
    midterm: {
      type: Number,
      min: [0, 'Grade cannot be negative'],
      max: [100, 'Grade cannot exceed 100']
    },
    final: {
      type: Number,
      min: [0, 'Grade cannot be negative'],
      max: [100, 'Grade cannot exceed 100']
    }
  },
  finalGrade: {
    type: Number,
    min: [0, 'Final grade cannot be negative'],
    max: [100, 'Final grade cannot exceed 100']
  },
  gpa: {
    type: Number,
    min: [0, 'GPA cannot be negative'],
    max: [4.0, 'GPA cannot exceed 4.0']
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  instructor: {
    type: String,
    trim: true
  },
  courseCode: {
    type: String,
    trim: true
  },
  credits: {
    type: Number,
    min: [1, 'Credits must be at least 1'],
    max: [6, 'Credits cannot exceed 6']
  },
  remarks: {
    type: String,
    trim: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: false // Not required for student submissions
  },
  publishedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Calculate final grade and GPA before saving
gradeSchema.pre('save', function(next) {
  if (this.grades.prelim && this.grades.midterm && this.grades.final) {
    // Calculate final grade (30% prelim, 30% midterm, 40% final)
    this.finalGrade = Math.round(
      (this.grades.prelim * 0.3) + 
      (this.grades.midterm * 0.3) + 
      (this.grades.final * 0.4)
    );
    
    // Calculate GPA based on final grade
    if (this.finalGrade >= 97) this.gpa = 4.0;
    else if (this.finalGrade >= 93) this.gpa = 3.7;
    else if (this.finalGrade >= 90) this.gpa = 3.3;
    else if (this.finalGrade >= 87) this.gpa = 3.0;
    else if (this.finalGrade >= 83) this.gpa = 2.7;
    else if (this.finalGrade >= 80) this.gpa = 2.3;
    else if (this.finalGrade >= 77) this.gpa = 2.0;
    else if (this.finalGrade >= 73) this.gpa = 1.7;
    else if (this.finalGrade >= 70) this.gpa = 1.3;
    else if (this.finalGrade >= 67) this.gpa = 1.0;
    else this.gpa = 0.0;
  }
  
  if (this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Index for efficient queries
gradeSchema.index({ student: 1, semester: 1, year: 1 });
gradeSchema.index({ subject: 1 });
gradeSchema.index({ status: 1 });

module.exports = mongoose.model('Grade', gradeSchema);
