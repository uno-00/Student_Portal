const express = require('express');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');
const { validateStudentRegistration, validateStudentLogin, validateAdminLogin } = require('../middleware/validation');

const router = express.Router();

// Generate JWT token
const generateToken = (id, userType) => {
  return jwt.sign({ id, userType }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @route   POST /api/auth/student/register
// @desc    Register a new student
// @access  Public
router.post('/student/register', validateStudentRegistration, async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, dateOfBirth, address, yearLevel, department, section, studentId } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Student already exists with this email'
      });
    }

    // Prepare student data - only include fields that are provided
    const studentData = {
      firstName,
      lastName,
      email,
      password,
      status: 'pending' // Explicitly set to pending
    };

    // Add optional fields only if provided
    if (phone) studentData.phone = phone;
    if (dateOfBirth) studentData.dateOfBirth = dateOfBirth;
    if (address) {
      // If address is a string, convert to object format
      if (typeof address === 'string') {
        studentData.address = { street: address };
      } else {
        studentData.address = address;
      }
    }
    if (yearLevel) studentData.yearLevel = yearLevel;
    if (department) studentData.department = department;
    if (section) studentData.section = section;
    if (studentId) studentData.studentId = studentId;

    // Create new student with pending status
    const student = await Student.create(studentData);

    // Do NOT return token - student must wait for admin approval
    res.status(201).json({
      success: true,
      message: 'Student registered successfully. Please wait for admin approval before you can login.',
      user: student
    });
  } catch (error) {
    console.error('Student registration error:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: errors[0] || 'Validation error',
        errors: errors
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/student/login
// @desc    Login student
// @access  Public
router.post('/student/login', validateStudentLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find student and include password for comparison
    const student = await Student.findOne({ email }).select('+password');
    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if student is active
    if (!student.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check if student is approved
    if (student.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending admin approval. Please wait for approval before logging in.'
      });
    }

    // Check password
    const isPasswordValid = await student.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    student.lastLogin = new Date();
    await student.save();

    const token = generateToken(student._id, 'student');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: student
    });
  } catch (error) {
    console.error('Student login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// @route   POST /api/auth/admin/login
// @desc    Login admin
// @access  Public
router.post('/admin/login', validateAdminLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin and include password for comparison
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check password
    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    const token = generateToken(admin._id, 'admin');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: admin
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user,
      userType: req.userType
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
});

module.exports = router;
