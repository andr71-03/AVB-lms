<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdminRoleLimit extends Model
{
    public $timestamps = false;

    protected $fillable = ['max_admins'];
}
