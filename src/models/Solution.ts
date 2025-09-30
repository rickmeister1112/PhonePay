export class Solution {
  private id: string;
  private userId: string;
  private problemId: string;
  private timeTakenInMinutes: number;
  private scoreEarned: number;
  private solvedAt: Date;

  constructor(
    id: string,
    userId: string,
    problemId: string,
    timeTakenInMinutes: number,
    scoreEarned: number
  ) {
    this.id = id;
    this.userId = userId;
    this.problemId = problemId;
    this.timeTakenInMinutes = timeTakenInMinutes;
    this.scoreEarned = scoreEarned;
    this.solvedAt = new Date();
  }

  getId(): string {
    return this.id;
  }

  getUserId(): string {
    return this.userId;
  }

  getProblemId(): string {
    return this.problemId;
  }

  getTimeTakenInMinutes(): number {
    return this.timeTakenInMinutes;
  }

  getScoreEarned(): number {
    return this.scoreEarned;
  }

  getSolvedAt(): Date {
    return this.solvedAt;
  }
}
