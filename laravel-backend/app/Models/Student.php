<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Jenssegers\Mongodb\Eloquent\Model;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Spatie\Permission\Traits\HasRoles;

class Student extends Model implements JWTSubject
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    protected $connection = 'mongodb';
    protected $collection = 'students';

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'password',
        'student_id',
        'phone',
        'date_of_birth',
        'address',
        'profile_image',
        'status',
        'enrollment_date',
        'last_login',
        'is_active',
        'email_verified_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'reset_password_token',
        'reset_password_expire',
        'email_verification_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'date_of_birth' => 'date',
        'enrollment_date' => 'datetime',
        'last_login' => 'datetime',
        'is_active' => 'boolean',
        'address' => 'array',
    ];

    // JWT Methods
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'user_type' => 'student',
            'status' => $this->status,
        ];
    }

    // Accessors & Mutators
    public function getFullNameAttribute()
    {
        return $this->first_name . ' ' . $this->last_name;
    }

    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = bcrypt($value);
    }

    // Relationships
    public function grades()
    {
        return $this->hasMany(Grade::class);
    }

    public function notifications()
    {
        return $this->hasMany(StudentNotification::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    // Methods
    public function isApproved()
    {
        return $this->status === 'approved';
    }

    public function isActive()
    {
        return $this->is_active;
    }

    public function generateStudentId()
    {
        $year = date('Y');
        $randomNum = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
        return "STU{$year}{$randomNum}";
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($student) {
            if (empty($student->student_id)) {
                $student->student_id = $student->generateStudentId();
            }
        });
    }
}
