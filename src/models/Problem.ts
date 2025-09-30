import { Difficulty } from './enums';

export class Problem {
  private id: string;
  private name: string;
  private description: string;
  private tags: string[];
  private difficulty: Difficulty;
  private score: number;
  private solvedByCount: number;
  private totalTimeSpent: number; // in minutes
  private likes: number;

  constructor(
    id: string,
    name: string,
    description: string,
    tags: string[],
    difficulty: Difficulty,
    score: number
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.tags = tags;
    this.difficulty = difficulty;
    this.score = score;
    this.solvedByCount = 0;
    this.totalTimeSpent = 0;
    this.likes = 0;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getDescription(): string {
    return this.description;
  }

  getTags(): string[] {
    return [...this.tags];
  }

  getDifficulty(): Difficulty {
    return this.difficulty;
  }

  getScore(): number {
    return this.score;
  }

  getSolvedByCount(): number {
    return this.solvedByCount;
  }

  incrementSolvedBy(): void {
    this.solvedByCount++;
  }

  addTimeSpent(timeInMinutes: number): void {
    this.totalTimeSpent += timeInMinutes;
  }

  getAverageTime(): number {
    if (this.solvedByCount === 0) return 0;
    return Math.round((this.totalTimeSpent / this.solvedByCount) * 100) / 100;
  }

  getLikes(): number {
    return this.likes;
  }

  incrementLikes(): void {
    this.likes++;
  }
}
