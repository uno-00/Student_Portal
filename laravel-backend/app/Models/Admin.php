<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Jenssegers\Mongodb\Eloquent\Model;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Spatie\Permission\Traits\HasRoles;

class Admin extends Model implements JWTSubject
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    protected $connection = 'mongodb';
    protected $collection = 'admins';

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'password',
        'admin_id',
        'role',
        'permissions',
        'phone',
        'profile_image',
        'is_active',
        'last_login',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'reset_password_token',
        'reset_password_expire',
    ];

    protected $casts = [
        'permissions' => 'array',
        'last_login' => 'datetime',
        'is_active' => 'boolean',
    ];

    // JWT Methods
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'user_type' => 'admin',
            'role' => $this->role,
            'permissions' => $this->permissions,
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
        return $this->hasMany(Grade::class, 'uploaded_by');
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class, 'sent_by');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    // Methods
    public function hasPermission($permission)
    {
        return in_array($permission, $this->permissions ?? []);
    }

    public function canManageStudents()
    {
        return $this->hasPermission('manage_students');
    }

    public function canManageGrades()
    {
        return $this->hasPermission('manage_grades');
    }

    public function canSendNotifications()
    {
        return $this->hasPermission('send_notifications');
    }

    public function canViewReports()
    {
        return $this->hasPermission('view_reports');
    }

    public function canManageSystem()
    {
        return $this->hasPermission('manage_system');
    }

    public function generateAdminId()
    {
        $year = date('Y');
        $randomNum = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
        return "ADM{$year}{$randomNum}";
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($admin) {
            if (empty($admin->admin_id)) {
                $admin->admin_id = $admin->generateAdminId();
            }
        });
    }
}
