import { Problem } from '../models/Problem';

export interface SortStrategy {
  sort(problems: Problem[]): Problem[];
}

export class ScoreSortStrategy implements SortStrategy {
  private ascending: boolean;

  constructor(ascending: boolean = false) {
    this.ascending = ascending;
  }

  sort(problems: Problem[]): Problem[] {
    return [...problems].sort((a, b) => {
      const scoreA = a.getScore();
      const scoreB = b.getScore();
      return this.ascending ? scoreA - scoreB : scoreB - scoreA;
  });
  }
}

export class DifficultySortStrategy implements SortStrategy {
  private difficultyOrder = { EASY: 1, MEDIUM: 2, HARD: 3 };
  private ascending: boolean;

  constructor(ascending: boolean = true) {
    this.ascending = ascending;
  }

  sort(problems: Problem[]): Problem[] {
    return [...problems].sort((a, b) => {
      const diffA = this.difficultyOrder[a.getDifficulty()];
      const diffB = this.difficultyOrder[b.getDifficulty()];
      return this.ascending ? diffA - diffB : diffB - diffA;
    });
  }
}

export class SolvedByCountSortStrategy implements SortStrategy {
  private ascending: boolean;

  constructor(ascending: boolean = false) {
    this.ascending = ascending;
  }

  sort(problems: Problem[]): Problem[] {
    return [...problems].sort((a, b) => {
      const countA = a.getSolvedByCount();
      const countB = b.getSolvedByCount();
      return this.ascending ? countA - countB : countB - countA;
    });
  }
}

export class NoSortStrategy implements SortStrategy {
  sort(problems: Problem[]): Problem[] {
    return problems;
  }
}
