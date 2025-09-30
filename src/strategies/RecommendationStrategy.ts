import { Problem } from '../models/Problem';

export interface RecommendationStrategy {
  recommend(solvedProblem: Problem, allProblems: Problem[], solvedProblemIds: string[]): Problem[];
}

export class TagBasedRecommendationStrategy implements RecommendationStrategy {
  private topN: number;

  constructor(topN: number = 5) {
    this.topN = topN;
  }

  recommend(solvedProblem: Problem, allProblems: Problem[], solvedProblemIds: string[]): Problem[] {
    const solvedTags = new Set(solvedProblem.getTags());
    const solvedIds = new Set(solvedProblemIds);

    // Filter out already solved problems
    const unsolved = allProblems.filter((p) => !solvedIds.has(p.getId()));

    // Calculate similarity score based on common tags
    const scored = unsolved.map((problem) => {
      const problemTags = new Set(problem.getTags());
      let commonTags = 0;
      
      solvedTags.forEach((tag) => {
        if (problemTags.has(tag)) commonTags++;
      });

      return { problem, score: commonTags };
    });

    // Sort by similarity and return top N
    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, this.topN)
      .map((item) => item.problem);
  }
}

export class HybridRecommendationStrategy implements RecommendationStrategy {
  private topN: number;

  constructor(topN: number = 5) {
    this.topN = topN;
  }

  recommend(solvedProblem: Problem, allProblems: Problem[], solvedProblemIds: string[]): Problem[] {
    const solvedTags = new Set(solvedProblem.getTags());
    const solvedIds = new Set(solvedProblemIds);

    // Filter out already solved problems
    const unsolved = allProblems.filter((p) => !solvedIds.has(p.getId()));

    // Calculate hybrid score (tags + popularity)
    const scored = unsolved.map((problem) => {
      const problemTags = new Set(problem.getTags());
      let commonTags = 0;
      
      solvedTags.forEach((tag) => {
        if (problemTags.has(tag)) commonTags++;
      });

      // Hybrid score: 70% tag similarity, 30% popularity
      const tagScore = commonTags / Math.max(solvedTags.size, 1);
      const popularityScore = problem.getSolvedByCount() / 100; // Normalize
      const hybridScore = tagScore * 0.7 + popularityScore * 0.3;

      return { problem, score: hybridScore };
    });

    // Sort by hybrid score and return top N
    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, this.topN)
      .map((item) => item.problem);
  }
}
