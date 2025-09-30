export class User {
  private id: string;
  private name: string;
  private department: string;
  private totalScore: number;
  private solvedProblemIds: Set<string>;

  constructor(id: string, name: string, department: string) {
    this.id = id;
    this.name = name;
    this.department = department;
    this.totalScore = 0;
    this.solvedProblemIds = new Set();
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getDepartment(): string {
    return this.department;
  }

  getTotalScore(): number {
    return this.totalScore;
  }

  addScore(score: number): void {
    this.totalScore += score;
  }

  addSolvedProblem(problemId: string): void {
    this.solvedProblemIds.add(problemId);
  }

  hasSolvedProblem(problemId: string): boolean {
    return this.solvedProblemIds.has(problemId);
  }

  getSolvedProblemIds(): string[] {
    return Array.from(this.solvedProblemIds);
  }

  getSolvedProblemsCount(): number {
    return this.solvedProblemIds.size;
  }
}
