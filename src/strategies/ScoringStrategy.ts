import { Problem } from '../models/Problem';

export interface ScoringStrategy {
  calculateScore(problem: Problem, timeTakenInMinutes: number): number;
}

export class BasicScoringStrategy implements ScoringStrategy {
  calculateScore(problem: Problem, timeTakenInMinutes: number): number {
    return problem.getScore();
  }
}

export class TimeBasedScoringStrategy implements ScoringStrategy {
  private maxTimeInMinutes: number;

  constructor(maxTimeInMinutes: number = 120) {
    this.maxTimeInMinutes = maxTimeInMinutes;
  }

  calculateScore(problem: Problem, timeTakenInMinutes: number): number {
    const baseScore = problem.getScore();
    
    // Bonus for solving quickly
    if (timeTakenInMinutes <= this.maxTimeInMinutes) {
      const timeFactor = 1 + (this.maxTimeInMinutes - timeTakenInMinutes) / this.maxTimeInMinutes * 0.5;
      return Math.round(baseScore * timeFactor);
    }
    
    return baseScore;
  }
}
