const mongoose = require('mongoose');
require('dotenv').config();

const Grade = require('../models/Grade');

const migrateSemesters = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB Connected');

    // Find all grades with old semester values
    const gradesToUpdate = await Grade.find({
      semester: { $in: ['Fall', 'Spring', 'Summer'] }
    });

    console.log(`Found ${gradesToUpdate.length} grades with old semester values`);

    // Update each grade
    let updated = 0;
    for (const grade of gradesToUpdate) {
      if (grade.semester === 'Fall') {
        grade.semester = '1st Sem';
        await grade.save();
        updated++;
      } else if (grade.semester === 'Spring') {
        grade.semester = '2nd Sem';
        await grade.save();
        updated++;
      } else if (grade.semester === 'Summer') {
        // Convert Summer to 1st Sem (or you can choose 2nd Sem)
        grade.semester = '1st Sem';
        await grade.save();
        updated++;
      }
    }

    console.log(`Successfully updated ${updated} grades`);
    console.log('Migration completed!');

    process.exit(0);
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

migrateSemesters();

