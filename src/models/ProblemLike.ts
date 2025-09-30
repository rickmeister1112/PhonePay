export class ProblemLike {
  private userId: string;
  private problemId: string;
  private likedAt: Date;

  constructor(userId: string, problemId: string) {
    this.userId = userId;
    this.problemId = problemId;
    this.likedAt = new Date();
  }

  getUserId(): string {
    return this.userId;
  }

  getProblemId(): string {
    return this.problemId;
  }

  getLikedAt(): Date {
    return this.likedAt;
  }
}
