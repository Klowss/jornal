<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'date',
        'desc',
        'teams',
        'created_by',
    ];

    protected $casts = [
        'teams' => 'array',
        'date'  => 'date:Y-m-d',
    ];
}
