const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Student = require('../models/Student');
const Admin = require('../models/Admin');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_portal', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await Student.deleteMany({});
    // await Admin.deleteMany({});

    // Create test admin
    const adminExists = await Admin.findOne({ email: 'admin@example.com' });
    if (!adminExists) {
      const admin = await Admin.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        isActive: true
      });
      console.log('✅ Test admin created:', admin.email);
    } else {
      console.log('ℹ️  Admin already exists:', adminExists.email);
    }

    // Create test student (approved)
    const studentExists = await Student.findOne({ email: 'student@example.com' });
    if (!studentExists) {
      const student = await Student.create({
        firstName: 'John',
        lastName: 'Doe',
        email: 'student@example.com',
        password: 'password',
        studentId: 'STU20240001',
        yearLevel: '1st Year',
        department: 'Computer Science',
        section: 'A',
        status: 'approved',
        isActive: true
      });
      console.log('✅ Test student created:', student.email, '(Status: approved)');
    } else {
      console.log('ℹ️  Student already exists:', studentExists.email);
      // Update student to approved if not already
      if (studentExists.status !== 'approved') {
        studentExists.status = 'approved';
        await studentExists.save();
        console.log('✅ Student status updated to approved');
      }
    }

    // Create pending student for testing
    const pendingStudentExists = await Student.findOne({ email: 'pending@example.com' });
    if (!pendingStudentExists) {
      const pendingStudent = await Student.create({
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'pending@example.com',
        password: 'password',
        studentId: 'STU20240002',
        yearLevel: '2nd Year',
        department: 'Engineering',
        section: 'B',
        status: 'pending',
        isActive: true
      });
      console.log('✅ Pending student created:', pendingStudent.email, '(Status: pending)');
    } else {
      console.log('ℹ️  Pending student already exists:', pendingStudentExists.email);
    }

    console.log('\n🎉 Database seeding completed!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin:');
    console.log('  Email: admin@example.com');
    console.log('  Password: admin123');
    console.log('\nStudent (Approved):');
    console.log('  Email: student@example.com');
    console.log('  Password: password');
    console.log('\nStudent (Pending):');
    console.log('  Email: pending@example.com');
    console.log('  Password: password');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();

