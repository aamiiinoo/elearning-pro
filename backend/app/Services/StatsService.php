<?php

namespace App\Services;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Petites fonctions communes aux statistiques formateur et admin.
 */
class StatsService
{
    /**
     * Transforme une liste de dates en nombre par mois, sur les N derniers mois.
     * Résultat : [ ['month' => '2026-07', 'label' => 'juil. 2026', 'count' => 6], ... ]
     *
     * Le regroupement est fait en PHP (et pas en SQL) pour fonctionner
     * à la fois avec MySQL et avec SQLite (utilisé par les tests).
     */
    public function perMonth(Collection $dates, int $months = 6): array
    {
        // Compte les dates par clé "AAAA-MM"
        $counts = $dates->countBy(fn ($date) => Carbon::parse($date)->format('Y-m'));

        $result = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $month = now()->startOfMonth()->subMonths($i);
            $result[] = [
                'month' => $month->format('Y-m'),
                'label' => $month->locale('fr')->translatedFormat('M Y'),
                'count' => (int) ($counts[$month->format('Y-m')] ?? 0),
            ];
        }

        return $result;
    }

    /** Début de la période couverte par perMonth(). */
    public function since(int $months = 6): Carbon
    {
        return now()->startOfMonth()->subMonths($months - 1);
    }

    /** Pourcentage arrondi, sans division par zéro. */
    public function percent(int $part, int $total): int
    {
        return $total > 0 ? (int) round($part * 100 / $total) : 0;
    }
}
