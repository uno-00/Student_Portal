const express = require('express');
const Grade = require('../models/Grade');
const Student = require('../models/Student');
const { protect, adminOnly, approvedStudentOnly } = require('../middleware/auth');
const { validateGrade } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/grades
// @desc    Get grades (student: own grades, admin: all grades)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { semester, year, subject, status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own published grades
    if (req.userType === 'student') {
      query.student = req.user._id;
      query.status = 'published'; // Students can only see published grades
    }
    
    // Admin can filter by student
    if (req.userType === 'admin' && req.query.studentId) {
      query.student = req.query.studentId;
    }
    
    // Handle semester filter - only 1st Sem is available
    if (semester && semester !== 'all') {
      query.semester = '1st Sem';
    }
    if (year) query.year = parseInt(year);
    if (subject) query.subject = { $regex: subject, $options: 'i' };
    if (status) query.status = status;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName email studentId')
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Transform old semester values (Fall/Spring) to new format (1st Sem/2nd Sem)
    const transformedGrades = grades.map(grade => {
      if (grade.semester === 'Fall') {
        grade.semester = '1st Sem';
        grade.save().catch(err => console.error('Error updating semester:', err));
      } else if (grade.semester === 'Spring') {
        grade.semester = '2nd Sem';
        grade.save().catch(err => console.error('Error updating semester:', err));
      }
      return grade;
    });

    const total = await Grade.countDocuments(query);

    res.json({
      success: true,
      count: transformedGrades.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: transformedGrades
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching grades'
    });
  }
});

// @route   GET /api/grades/:id
// @desc    Get single grade
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate('student', 'firstName lastName email studentId')
      .populate('uploadedBy', 'firstName lastName email');
    
    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    // Check if student can access this grade
    if (req.userType === 'student' && grade.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Transform old semester values (Fall/Spring) to new format (1st Sem/2nd Sem)
    if (grade.semester === 'Fall') {
      grade.semester = '1st Sem';
      grade.save().catch(err => console.error('Error updating semester:', err));
    } else if (grade.semester === 'Spring') {
      grade.semester = '2nd Sem';
      grade.save().catch(err => console.error('Error updating semester:', err));
    }

    res.json({
      success: true,
      data: grade
    });
  } catch (error) {
    console.error('Get grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching grade'
    });
  }
});

// @route   POST /api/grades
// @desc    Create new grade (admin only, or student for subject submission)
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    // If student is creating, allow only draft status for their own subjects
    if (req.userType === 'student') {
      // Students can only create draft grades for themselves
      if (req.body.student && req.body.student !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only submit subjects for yourself'
        });
      }
      
      // Force student to be the logged-in student
      req.body.student = req.user._id;
      
      // Students can only create draft grades
      req.body.status = 'draft';
      
      // Set uploadedBy to null for student submissions (will be set by admin later)
      req.body.uploadedBy = null;
    } else {
      // Admin creating grade
      if (req.userType !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin access required'
        });
      }
      req.body.uploadedBy = req.user._id;
    }

    // Validate required fields
    if (!req.body.subject || !req.body.semester || !req.body.year) {
      return res.status(400).json({
        success: false,
        message: 'Subject, semester, and year are required'
      });
    }

    // If admin is creating a grade with any grade value, auto-publish it
    // This ensures students immediately see their grades
    if (req.userType === 'admin' && req.body.grades && (
      req.body.grades.prelim !== undefined || 
      req.body.grades.midterm !== undefined || 
      req.body.grades.final !== undefined
    )) {
      req.body.status = 'published';
      req.body.publishedAt = new Date();
    }

    const grade = await Grade.create(req.body);

    const populatedGrade = await Grade.findById(grade._id)
      .populate('student', 'firstName lastName email studentId')
      .populate('uploadedBy', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: req.userType === 'student' 
        ? 'Subject submitted successfully' 
        : 'Grade created successfully',
      data: populatedGrade
    });
  } catch (error) {
    console.error('Create grade error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: errors[0] || 'Validation error',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating grade'
    });
  }
});

// @route   PUT /api/grades/:id
// @desc    Update grade (admin only)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, validateGrade, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    
    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    // Update grade fields (except grades, which we handle separately)
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'grades') {
        grade[key] = req.body[key];
      }
    });

    // Handle grades update separately to properly merge with existing values
    if (req.body.grades) {
      if (!grade.grades) {
        grade.grades = {};
      }
      
      // Update individual grade values if provided
      if (req.body.grades.prelim !== undefined) {
        if (req.body.grades.prelim === null || req.body.grades.prelim === '' || req.body.grades.prelim === undefined) {
          grade.grades.prelim = null;
        } else {
          grade.grades.prelim = Number(req.body.grades.prelim);
        }
      }
      if (req.body.grades.midterm !== undefined) {
        if (req.body.grades.midterm === null || req.body.grades.midterm === '' || req.body.grades.midterm === undefined) {
          grade.grades.midterm = null;
        } else {
          grade.grades.midterm = Number(req.body.grades.midterm);
        }
      }
      if (req.body.grades.final !== undefined) {
        if (req.body.grades.final === null || req.body.grades.final === '' || req.body.grades.final === undefined) {
          grade.grades.final = null;
        } else {
          grade.grades.final = Number(req.body.grades.final);
        }
      }
    }

    // Auto-publish if admin is adding/updating any grade value (prelim, midterm, or final)
    // This ensures students immediately see their grades
    if (req.userType === 'admin') {
      // Get current grade values after update
      const prelimValue = grade.grades?.prelim;
      const midtermValue = grade.grades?.midterm;
      const finalValue = grade.grades?.final;
      
      // Simple check: if any grade value is a number (including 0), publish it
      // A value of 0 is still a valid grade
      const hasPrelim = typeof prelimValue === 'number' && !isNaN(prelimValue);
      const hasMidterm = typeof midtermValue === 'number' && !isNaN(midtermValue);
      const hasFinal = typeof finalValue === 'number' && !isNaN(finalValue);
      
      const hasAnyGradeValue = hasPrelim || hasMidterm || hasFinal;
      
      console.log('🔍 Auto-publish check:', {
        gradeId: grade._id,
        prelim: prelimValue,
        prelimType: typeof prelimValue,
        hasPrelim,
        midterm: midtermValue,
        midtermType: typeof midtermValue,
        hasMidterm,
        final: finalValue,
        finalType: typeof finalValue,
        hasFinal,
        hasAnyGradeValue,
        currentStatus: grade.status
      });
      
      // Auto-publish if grade has any value (including 0)
      if (hasAnyGradeValue) {
        const oldStatus = grade.status;
        grade.status = 'published';
        if (!grade.publishedAt) {
          grade.publishedAt = new Date();
        }
        console.log(`✅ AUTO-PUBLISHED grade ${grade._id} - Status: ${oldStatus} → published`, {
          prelim: prelimValue,
          midterm: midtermValue,
          final: finalValue
        });
      } else {
        console.log(`❌ Grade ${grade._id} NOT auto-published - no number values found`);
      }
    }

    await grade.save();

    const updatedGrade = await Grade.findById(grade._id)
      .populate('student', 'firstName lastName email studentId')
      .populate('uploadedBy', 'firstName lastName email');

    console.log('💾 Grade saved:', {
      gradeId: updatedGrade._id,
      status: updatedGrade.status,
      publishedAt: updatedGrade.publishedAt,
      grades: updatedGrade.grades,
      student: updatedGrade.student?._id || updatedGrade.student
    });

    res.json({
      success: true,
      message: 'Grade updated successfully',
      data: updatedGrade
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating grade'
    });
  }
});

// @route   PUT /api/grades/:id/publish
// @desc    Publish grade (admin only)
// @access  Private/Admin
router.put('/:id/publish', protect, adminOnly, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    
    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    // If already published, return success instead of error
    if (grade.status === 'published') {
      return res.json({
        success: true,
        message: 'Grade is already published',
        data: grade
      });
    }

    grade.status = 'published';
    grade.publishedAt = new Date();
    await grade.save();

    res.json({
      success: true,
      message: 'Grade published successfully',
      data: grade
    });
  } catch (error) {
    console.error('Publish grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while publishing grade'
    });
  }
});

// @route   DELETE /api/grades/:id
// @desc    Delete grade (admin only)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    
    if (!grade) {
      return res.status(404).json({
        success: false,
        message: 'Grade not found'
      });
    }

    await Grade.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Grade deleted successfully'
    });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting grade'
    });
  }
});

// @route   GET /api/grades/student/:studentId
// @desc    Get grades for specific student (admin: any student, student: own grades only)
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    // Students can only view their own grades
    if (req.userType === 'student' && req.params.studentId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own grades'
      });
    }

    const { semester, year, status } = req.query;
    
    let query = { student: req.params.studentId };
    
    // Handle semester filter - only 1st Sem is available
    if (semester && semester !== 'all') {
      query.semester = '1st Sem';
    }
    if (year) query.year = parseInt(year);
    // Students can see both draft and published, admin can see all
    if (status) query.status = status;

    const grades = await Grade.find(query)
      .populate('student', 'firstName lastName email studentId')
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    // Transform old semester values (Fall/Spring) to new format (1st Sem/2nd Sem)
    const transformedGrades = grades.map(grade => {
      if (grade.semester === 'Fall') {
        grade.semester = '1st Sem';
        grade.save().catch(err => console.error('Error updating semester:', err));
      } else if (grade.semester === 'Spring') {
        grade.semester = '2nd Sem';
        grade.save().catch(err => console.error('Error updating semester:', err));
      }
      return grade;
    });

    res.json({
      success: true,
      count: transformedGrades.length,
      data: transformedGrades
    });
  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student grades'
    });
  }
});

// @route   GET /api/grades/stats/overview
// @desc    Get grade statistics (admin only)
// @access  Private/Admin
router.get('/stats/overview', protect, adminOnly, async (req, res) => {
  try {
    const totalGrades = await Grade.countDocuments();
    const publishedGrades = await Grade.countDocuments({ status: 'published' });
    const draftGrades = await Grade.countDocuments({ status: 'draft' });
    
    // Average GPA
    const avgGpaResult = await Grade.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: null, avgGpa: { $avg: '$gpa' } } }
    ]);
    
    const averageGpa = avgGpaResult.length > 0 ? avgGpaResult[0].avgGpa : 0;

    res.json({
      success: true,
      data: {
        total: totalGrades,
        published: publishedGrades,
        draft: draftGrades,
        averageGpa: Math.round(averageGpa * 100) / 100
      }
    });
  } catch (error) {
    console.error('Get grade stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching grade statistics'
    });
  }
});

module.exports = router;
