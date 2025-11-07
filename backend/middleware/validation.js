const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg);
    return res.status(400).json({
      success: false,
      message: errorMessages[0] || 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Student registration validation
const validateStudentRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('phone')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .custom((value) => {
      if (!value || value === '') return true; // Allow empty
      if (value.length < 10 || value.length > 20) {
        throw new Error('Phone number must be between 10 and 20 characters');
      }
      return true;
    }),
  
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  
  body('yearLevel')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Year level must not exceed 50 characters'),
  
  body('department')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Department must not exceed 100 characters'),
  
  body('section')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Section must not exceed 50 characters'),
  
  body('studentId')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Student ID must not exceed 50 characters'),
  
  handleValidationErrors
];

// Student login validation
const validateStudentLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Admin login validation
const validateAdminLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Grade validation
const validateGrade = [
  body('student')
    .isMongoId()
    .withMessage('Valid student ID is required'),
  
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Subject must be between 2 and 100 characters'),
  
  body('semester')
    .isIn(['1st Sem'])
    .withMessage('Semester must be 1st Sem'),
  
  body('year')
    .isInt({ min: 2020, max: 2030 })
    .withMessage('Year must be between 2020 and 2030'),
  
  body('grades.prelim')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Prelim grade must be between 0 and 100'),
  
  body('grades.midterm')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Midterm grade must be between 0 and 100'),
  
  body('grades.final')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Final grade must be between 0 and 100'),
  
  body('instructor')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Instructor name must be between 2 and 100 characters'),
  
  body('courseCode')
    .optional()
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('Course code must be between 2 and 20 characters'),
  
  body('credits')
    .optional()
    .isInt({ min: 1, max: 6 })
    .withMessage('Credits must be between 1 and 6'),
  
  handleValidationErrors
];

// Notification validation
const validateNotification = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters'),
  
  body('type')
    .isIn(['general', 'grade_release', 'registration', 'assignment', 'system', 'announcement'])
    .withMessage('Invalid notification type'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  
  body('recipients')
    .isIn(['all_students', 'specific_students', 'pending_students', 'approved_students'])
    .withMessage('Invalid recipient type'),
  
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid scheduled date'),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateStudentRegistration,
  validateStudentLogin,
  validateAdminLogin,
  validateGrade,
  validateNotification
};
