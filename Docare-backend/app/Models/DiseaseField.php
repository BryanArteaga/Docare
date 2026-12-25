<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DiseaseField extends Model
{
    protected $fillable = [
        'disease_id',
        'field_id',
        'label',
        'unit',
        'type',
        'options',
        'min',
        'max',
        'required',
        'recommended',
        'automatic',
        'visible',
        'order',
    ];

    protected $casts = [
        'options' => 'json',
        'required' => 'boolean',
        'recommended' => 'boolean',
        'automatic' => 'boolean',
        'visible' => 'boolean',
    ];

    public function disease(): BelongsTo
    {
        return $this->belongsTo(Disease::class);
    }
}
