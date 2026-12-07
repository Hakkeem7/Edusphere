import { getDatabase } from './db.ts';
import { Recommendation } from '../types/index.ts';

/**
 * Deterministic recommendation scoring engine based on Section 17 formula:
 * relevance_score = 0.35 * goal_alignment + 0.30 * interest_alignment + 0.20 * demonstrated_skill_alignment + 0.15 * dev_goal_alignment
 */
export function computeRecommendationScore(
  goalAlignment: number,
  interestAlignment: number,
  skillAlignment: number,
  devGoalAlignment: number
): { score: number; breakdown: Recommendation['scoreBreakdown'] } {
  // Clamp between 0.0 and 1.0
  const g = Math.max(0, Math.min(1, goalAlignment));
  const i = Math.max(0, Math.min(1, interestAlignment));
  const s = Math.max(0, Math.min(1, skillAlignment));
  const d = Math.max(0, Math.min(1, devGoalAlignment));

  const totalScore = Number((0.35 * g + 0.30 * i + 0.20 * s + 0.15 * d).toFixed(2));

  return {
    score: totalScore,
    breakdown: {
      goalAlignment: g,
      interestAlignment: i,
      skillAlignment: s,
      devGoalAlignment: d
    }
  };
}

export function generateActivityRecommendationsForStudent(studentId: string): Recommendation[] {
  const db = getDatabase();
  const student = db.students.find(s => s.id === studentId);
  if (!student) return [];

  const interests = db.studentInterests.filter(i => i.studentId === studentId);
  const skills = db.skillRecords.filter(s => s.studentId === studentId);
  const goals = db.developmentGoals.filter(g => g.studentId === studentId);
  const records = db.academicRecords.filter(r => r.studentId === studentId);

  // Return existing database recommendations or dynamically scored items if empty
  const existing = db.recommendations.filter(r => r.studentId === studentId);
  if (existing.length > 0) {
    return existing;
  }

  // Generate catalog of realistic recommendations scored against profile
  const opportunityCatalog = [
    {
      title: 'State University High-Performance Computing & Parallel Algorithms Workshop',
      category: 'Computer Science & STEM',
      targetTopics: ['Computer Science', 'Algorithms', 'Python'],
      difficultyLevel: 'Intermediate' as const,
      expectedOutcome: 'Gain practical experience with multithreaded OpenMP paradigms and distributed vector processing.',
      suggestedNextStep: 'Review the registration prerequisites and discuss the application with your computer science advisor.'
    },
    {
      title: 'Regional Autonomous Robotics & Embedded Systems Hackathon',
      category: 'Robotics & Hardware',
      targetTopics: ['Robotics', 'C++', 'Microcontroller', 'Embedded'],
      difficultyLevel: 'Advanced' as const,
      expectedOutcome: 'Build rapid sensor-fusion firmware and compete against high school collegiate teams.',
      suggestedNextStep: 'Coordinate team registration and test sensor communications.'
    },
    {
      title: 'Peer Mathematics & CS Tutoring Circle Leadership',
      category: 'Leadership & Service',
      targetTopics: ['Mathematics', 'Communication', 'Tutoring'],
      difficultyLevel: 'Beginner' as const,
      expectedOutcome: 'Deepen conceptual foundation by instructing introductory algebra students.',
      suggestedNextStep: 'Sign up for Wednesday afternoon tutoring slots.'
    },
    {
      title: 'American Physical Society Youth STEM Research Symposium',
      category: 'Scientific Research',
      targetTopics: ['Physics', 'Mechanics', 'Research'],
      difficultyLevel: 'Advanced' as const,
      expectedOutcome: 'Master scientific abstract drafting and defend experimental poster presentations.',
      suggestedNextStep: 'Draft a 300-word research summary from your latest laboratory practicum.'
    }
  ];

  const generated: Recommendation[] = opportunityCatalog.map((opp, idx) => {
    // Calculate alignment
    const interestHit = interests.some(i => opp.targetTopics.some(t => i.interestName.toLowerCase().includes(t.toLowerCase())));
    const skillHit = skills.some(s => opp.targetTopics.some(t => s.skillName.toLowerCase().includes(t.toLowerCase())));
    const recordHit = records.some(r => opp.targetTopics.some(t => r.subject.toLowerCase().includes(t.toLowerCase())));
    const goalHit = goals.some(g => opp.targetTopics.some(t => g.title.toLowerCase().includes(t.toLowerCase())));

    const gScore = goalHit ? 0.92 : 0.65;
    const iScore = interestHit ? 0.90 : 0.60;
    const sScore = skillHit ? 0.88 : 0.70;
    const dScore = recordHit ? 0.85 : 0.65;

    const { score, breakdown } = computeRecommendationScore(gScore, iScore, sScore, dScore);

    const supportingEvidence: string[] = [];
    if (recordHit) supportingEvidence.push('Consistent academic achievement in related coursework');
    if (skillHit) supportingEvidence.push('Demonstrated evidence in student portfolio');
    if (interestHit) supportingEvidence.push('Student-declared interest alignment');

    return {
      id: `rec-gen-${idx + 1}-${Date.now()}`,
      studentId,
      title: opp.title,
      category: opp.category,
      reason: `Calculated relevance score of ${(score * 100).toFixed(0)}% based on documented interest, course performance, and active development milestones.`,
      supportingEvidence: supportingEvidence.length > 0 ? supportingEvidence : ['Exploratory development recommendation'],
      difficultyLevel: opp.difficultyLevel,
      expectedOutcome: opp.expectedOutcome,
      suggestedNextStep: opp.suggestedNextStep,
      score,
      scoreBreakdown: breakdown,
      feedbackStatus: 'pending'
    };
  });

  return generated;
}
