import { Solution } from '../models/Solution';

export class SolutionRepository {
  private solutions: Map<string, Solution>;
  private solutionIdCounter: number;
  private userSolutions: Map<string, Set<string>>; // userId -> Set of solutionIds
  private problemSolutions: Map<string, Set<string>>; // problemId -> Set of solutionIds

  constructor() {
    this.solutions = new Map();
    this.solutionIdCounter = 1;
    this.userSolutions = new Map();
    this.problemSolutions = new Map();
  }

  generateId(): string {
    return `SOLUTION_${this.solutionIdCounter++}`;
  }

  save(solution: Solution): void {
    this.solutions.set(solution.getId(), solution);

    // Update index for user solutions
    if (!this.userSolutions.has(solution.getUserId())) {
      this.userSolutions.set(solution.getUserId(), new Set());
    }
    this.userSolutions.get(solution.getUserId())!.add(solution.getId());

    // Update index for problem solutions
    if (!this.problemSolutions.has(solution.getProblemId())) {
      this.problemSolutions.set(solution.getProblemId(), new Set());
    }
    this.problemSolutions.get(solution.getProblemId())!.add(solution.getId());
  }

  findById(solutionId: string): Solution | undefined {
    return this.solutions.get(solutionId);
  }

  findByUserId(userId: string): Solution[] {
    const solutionIds = this.userSolutions.get(userId);
    if (!solutionIds) return [];

    return Array.from(solutionIds)
      .map((id) => this.solutions.get(id))
      .filter((solution): solution is Solution => solution !== undefined);
  }

  findByProblemId(problemId: string): Solution[] {
    const solutionIds = this.problemSolutions.get(problemId);
    if (!solutionIds) return [];

    return Array.from(solutionIds)
      .map((id) => this.solutions.get(id))
      .filter((solution): solution is Solution => solution !== undefined);
  }

  findByUserAndProblem(userId: string, problemId: string): Solution | undefined {
    const userSolutionIds = this.userSolutions.get(userId);
    if (!userSolutionIds) return undefined;

    for (const solutionId of userSolutionIds) {
      const solution = this.solutions.get(solutionId);
      if (solution && solution.getProblemId() === problemId) {
        return solution;
      }
    }
    return undefined;
  }
}
