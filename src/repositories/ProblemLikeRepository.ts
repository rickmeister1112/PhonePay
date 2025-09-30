import { ProblemLike } from '../models/ProblemLike';

export class ProblemLikeRepository {
  private likes: Map<string, Set<string>>; // problemId -> Set of userIds
  private userLikes: Map<string, Set<string>>; // userId -> Set of problemIds

  constructor() {
    this.likes = new Map();
    this.userLikes = new Map();
  }

  addLike(userId: string, problemId: string): void {
    // Add to problem likes
    if (!this.likes.has(problemId)) {
      this.likes.set(problemId, new Set());
    }
    this.likes.get(problemId)!.add(userId);

    // Add to user likes
    if (!this.userLikes.has(userId)) {
      this.userLikes.set(userId, new Set());
    }
    this.userLikes.get(userId)!.add(problemId);
  }

  removeLike(userId: string, problemId: string): void {
    // Remove from problem likes
    this.likes.get(problemId)?.delete(userId);
    if (this.likes.get(problemId)?.size === 0) {
      this.likes.delete(problemId);
    }

    // Remove from user likes
    this.userLikes.get(userId)?.delete(problemId);
    if (this.userLikes.get(userId)?.size === 0) {
      this.userLikes.delete(userId);
    }
  }

  hasUserLiked(userId: string, problemId: string): boolean {
    return this.likes.get(problemId)?.has(userId) ?? false;
  }

  getLikeCount(problemId: string): number {
    return this.likes.get(problemId)?.size ?? 0;
  }

  getUserLikes(userId: string): string[] {
    return Array.from(this.userLikes.get(userId) ?? []);
  }

  getProblemLikers(problemId: string): string[] {
    return Array.from(this.likes.get(problemId) ?? []);
  }
}
