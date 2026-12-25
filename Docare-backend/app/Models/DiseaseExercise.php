<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DiseaseExercise extends Model
{
    protected $fillable = [
        'disease_id',
        'name',
        'duration',
        'intensity',
        'frequency',
        'description',
        'order',
        'series',
        'tiempo_serie',
    ];

    public function disease(): BelongsTo
    {
        return $this->belongsTo(Disease::class);
    }
}
