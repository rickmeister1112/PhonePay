import { Problem } from '../models/Problem';
import { Difficulty } from '../models/enums';

export interface FilterStrategy {
  filter(problems: Problem[]): Problem[];
}

export class DifficultyFilterStrategy implements FilterStrategy {
  private difficulty: Difficulty;

  constructor(difficulty: Difficulty) {
    this.difficulty = difficulty;
  }

  filter(problems: Problem[]): Problem[] {
    return problems.filter((problem) => problem.getDifficulty() === this.difficulty);
  }
}

export class TagFilterStrategy implements FilterStrategy {
  private tag: string;

  constructor(tag: string) {
    this.tag = tag;
  }

  filter(problems: Problem[]): Problem[] {
    return problems.filter((problem) => problem.getTags().includes(this.tag));
  }
}

export class CompositeFilterStrategy implements FilterStrategy {
  private filters: FilterStrategy[];

  constructor(filters: FilterStrategy[]) {
    this.filters = filters;
  }

  filter(problems: Problem[]): Problem[] {
    let result = problems;
    for (const filterStrategy of this.filters) {
      result = filterStrategy.filter(result);
    }
    return result;
  }
}

export class NoFilterStrategy implements FilterStrategy {
  filter(problems: Problem[]): Problem[] {
    return problems;
  }
}
