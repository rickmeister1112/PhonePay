import { Problem } from '../models/Problem';
import { Difficulty } from '../models/enums';

export class ProblemRepository {
  private problems: Map<string, Problem>;

  constructor() {
    this.problems = new Map();
  }

  save(problem: Problem): void {
    this.problems.set(problem.getId(), problem);
  }

  findById(problemId: string): Problem | undefined {
    return this.problems.get(problemId);
  }

  findAll(): Problem[] {
    return Array.from(this.problems.values());
  }

  exists(problemId: string): boolean {
    return this.problems.has(problemId);
  }

  findByDifficulty(difficulty: Difficulty): Problem[] {
    return Array.from(this.problems.values()).filter(
      (problem) => problem.getDifficulty() === difficulty
    );
  }

  findByTag(tag: string): Problem[] {
    return Array.from(this.problems.values()).filter((problem) =>
      problem.getTags().includes(tag)
    );
  }
}
