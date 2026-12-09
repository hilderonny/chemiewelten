// Achievements: derived from the save only (lessons, stars, badges, level).
// None depend on time, speed, days or streaks. Ids are stored in saves:
// never rename one. Rules live in `progression.js` (`gameStats`,
// `achievementProgress`, `newAchievements`).

export const CATEGORIES = {
  milestone: { name: 'Meilensteine', sprite: 'ach-milestone' },
  perfect: { name: 'Perfektion', sprite: 'ach-perfect' },
  // explorer: used from M3 (discoveries in the free lab)
  explorer: { name: 'Entdecker', sprite: 'ach-explorer' },
}

// stat: key of `gameStats`; goal: number.
export const STATS = ['lessons', 'perfectLessons', 'areas', 'perfectAreas', 'level']

// Unit shown in the progress text („23/50 Lektionen“).
export const STAT_UNITS = {
  lessons: 'Lektionen', perfectLessons: 'Lektionen mit 3 Sternen', areas: 'Abzeichen',
  perfectAreas: 'Gebiete mit 3 Sternen', level: 'Level',
}

export const achievements = [
  { id: 'first-lesson', category: 'milestone', title: 'Erste Schritte', description: 'Schließe deine erste Lektion ab.', stat: 'lessons', goal: 1 },
  { id: 'lessons-10', category: 'milestone', title: 'Fleißig', description: 'Schließe 10 Lektionen ab.', stat: 'lessons', goal: 10 },
  { id: 'lessons-50', category: 'milestone', title: 'Wissensdurst', description: 'Schließe 50 Lektionen ab.', stat: 'lessons', goal: 50 },
  { id: 'lessons-100', category: 'milestone', title: 'Hundert!', description: 'Schließe 100 Lektionen ab.', stat: 'lessons', goal: 100 },
  { id: 'first-area', category: 'milestone', title: 'Gebiet erobert', description: 'Verdiene dein erstes Gebiets-Abzeichen.', stat: 'areas', goal: 1 },
  { id: 'areas-5', category: 'milestone', title: 'Abzeichen-Sammlung', description: 'Verdiene 5 Gebiets-Abzeichen.', stat: 'areas', goal: 5 },
  { id: 'level-5', category: 'milestone', title: 'Level 5', description: 'Erreiche Level 5.', stat: 'level', goal: 5 },
  { id: 'level-10', category: 'milestone', title: 'Level 10', description: 'Erreiche Level 10.', stat: 'level', goal: 10 },
  { id: 'perfect-10', category: 'perfect', title: 'Sternensammler', description: 'Schließe 10 Lektionen mit 3 Sternen ab.', stat: 'perfectLessons', goal: 10 },
  { id: 'perfect-area', category: 'perfect', title: 'Makellos', description: 'Hol in allen Lektionen eines Gebiets 3 Sterne.', stat: 'perfectAreas', goal: 1 },
]

export const achievementById = (id) => achievements.find((a) => a.id === id)
