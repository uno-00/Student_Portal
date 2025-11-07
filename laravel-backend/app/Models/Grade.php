<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Jenssegers\Mongodb\Eloquent\Model;

class Grade extends Model
{
    use HasFactory;

    protected $connection = 'mongodb';
    protected $collection = 'grades';

    protected $fillable = [
        'student_id',
        'subject',
        'semester',
        'year',
        'prelim_grade',
        'midterm_grade',
        'final_grade',
        'final_grade_calculated',
        'gpa',
        'status',
        'instructor',
        'course_code',
        'credits',
        'remarks',
        'uploaded_by',
        'published_at',
    ];

    protected $casts = [
        'prelim_grade' => 'decimal:2',
        'midterm_grade' => 'decimal:2',
        'final_grade' => 'decimal:2',
        'final_grade_calculated' => 'decimal:2',
        'gpa' => 'decimal:2',
        'credits' => 'integer',
        'year' => 'integer',
        'published_at' => 'datetime',
    ];

    // Relationships
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function uploadedBy()
    {
        return $this->belongsTo(Admin::class, 'uploaded_by');
    }

    // Scopes
    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    public function scopeBySemester($query, $semester, $year)
    {
        return $query->where('semester', $semester)->where('year', $year);
    }

    public function scopeByStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    // Accessors & Mutators
    public function getFinalGradeAttribute($value)
    {
        if ($this->prelim_grade && $this->midterm_grade && $this->final_grade) {
            return round(
                ($this->prelim_grade * 0.3) + 
                ($this->midterm_grade * 0.3) + 
                ($this->final_grade * 0.4),
                2
            );
        }
        return $value;
    }

    public function getGpaAttribute($value)
    {
        if ($this->final_grade_calculated) {
            return $this->calculateGPA($this->final_grade_calculated);
        }
        return $value;
    }

    // Methods
    public function calculateGPA($finalGrade)
    {
        if ($finalGrade >= 97) return 4.0;
        if ($finalGrade >= 93) return 3.7;
        if ($finalGrade >= 90) return 3.3;
        if ($finalGrade >= 87) return 3.0;
        if ($finalGrade >= 83) return 2.7;
        if ($finalGrade >= 80) return 2.3;
        if ($finalGrade >= 77) return 2.0;
        if ($finalGrade >= 73) return 1.7;
        if ($finalGrade >= 70) return 1.3;
        if ($finalGrade >= 67) return 1.0;
        return 0.0;
    }

    public function publish()
    {
        $this->status = 'published';
        $this->published_at = now();
        $this->save();
    }

    public function isPublished()
    {
        return $this->status === 'published';
    }

    public function getGradeLetter()
    {
        $grade = $this->final_grade_calculated;
        if ($grade >= 97) return 'A+';
        if ($grade >= 93) return 'A';
        if ($grade >= 90) return 'A-';
        if ($grade >= 87) return 'B+';
        if ($grade >= 83) return 'B';
        if ($grade >= 80) return 'B-';
        if ($grade >= 77) return 'C+';
        if ($grade >= 73) return 'C';
        if ($grade >= 70) return 'C-';
        if ($grade >= 67) return 'D+';
        if ($grade >= 65) return 'D';
        return 'F';
    }

    protected static function boot()
    {
        parent::boot();

        static::saving(function ($grade) {
            if ($grade->prelim_grade && $grade->midterm_grade && $grade->final_grade) {
                $grade->final_grade_calculated = round(
                    ($grade->prelim_grade * 0.3) + 
                    ($grade->midterm_grade * 0.3) + 
                    ($grade->final_grade * 0.4),
                    2
                );
                $grade->gpa = $grade->calculateGPA($grade->final_grade_calculated);
            }
        });
    }
}
