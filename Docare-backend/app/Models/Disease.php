<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Disease extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'color',
        'color_dark',
        'color_light',
        'icon',
        'image_path',
        'description',
    ];

    public function fields(): HasMany
    {
        return $this->hasMany(DiseaseField::class)->orderBy('order');
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(DiseaseExercise::class)->orderBy('order');
    }

    public function advice(): HasMany
    {
        return $this->hasMany(DiseaseAdvice::class)->orderBy('order');
    }
}
