import { User } from '../models/User';
import { Problem } from '../models/Problem';
import { Solution } from '../models/Solution';
import { Difficulty, LeaderboardType } from '../models/enums';
import { UserRepository } from '../repositories/UserRepository';
import { ProblemRepository } from '../repositories/ProblemRepository';
import { SolutionRepository } from '../repositories/SolutionRepository';
import { ProblemLikeRepository } from '../repositories/ProblemLikeRepository';
import { ScoringStrategy } from '../strategies/ScoringStrategy';
import { FilterStrategy, NoFilterStrategy } from '../strategies/FilterStrategy';
import { SortStrategy, NoSortStrategy } from '../strategies/SortStrategy';
import { RecommendationStrategy } from '../strategies/RecommendationStrategy';

export interface ProblemInfo {
  id: string;
  name: string;
  description: string;
  tags: string[];
  difficulty: Difficulty;
  score: number;
  solvedByCount: number;
  averageTime: number;
}

export interface UserLeaderboardEntry {
  userId: string;
  name: string;
  department: string;
  score: number;
  solvedProblems: ProblemInfo[];
}

export interface DepartmentLeaderboardEntry {
  department: string;
  totalScore: number;
  userCount: number;
}

export class HackathonService {
  private userRepository: UserRepository;
  private problemRepository: ProblemRepository;
  private solutionRepository: SolutionRepository;
  private problemLikeRepository: ProblemLikeRepository;
  private scoringStrategy: ScoringStrategy;
  private recommendationStrategy: RecommendationStrategy;

  constructor(
    userRepository: UserRepository,
    problemRepository: ProblemRepository,
    solutionRepository: SolutionRepository,
    problemLikeRepository: ProblemLikeRepository,
    scoringStrategy: ScoringStrategy,
    recommendationStrategy: RecommendationStrategy
  ) {
    this.userRepository = userRepository;
    this.problemRepository = problemRepository;
    this.solutionRepository = solutionRepository;
    this.problemLikeRepository = problemLikeRepository;
    this.scoringStrategy = scoringStrategy;
    this.recommendationStrategy = recommendationStrategy;
  }

  addUser(name: string, department: string): string {
    if (!name || name.trim() === '') {
      console.error('Error: User name cannot be empty');
      throw new Error('User name cannot be empty');
    }
    if (!department || department.trim() === '') {
      console.error('Error: Department name cannot be empty');
      throw new Error('Department name cannot be empty');
    }

    const userId = this.userRepository.generateId();
    const user = new User(userId, name.trim(), department.trim());
    this.userRepository.save(user);
    
    console.log(`User registered successfully: ${name} (${userId}) from ${department} department`);
    return userId;
  }

  addProblem(
    id: string,
    name: string,
    description: string,
    tags: string[],
    difficulty: Difficulty,
    score: number
  ): void {
    if (this.problemRepository.exists(id)) {
      console.error(`Error: Problem with ID ${id} already exists`);
      throw new Error(`Problem with ID ${id} already exists`);
    }

    if (!name || name.trim() === '') {
      console.error('Error: Problem name cannot be empty');
      throw new Error('Problem name cannot be empty');
    }

    if (!description || description.trim() === '') {
      console.error('Error: Problem description cannot be empty');
      throw new Error('Problem description cannot be empty');
    }

    if (!tags || tags.length === 0) {
      console.error('Error: Problem must have at least one tag');
      throw new Error('Problem must have at least one tag');
    }

    if (score <= 0) {
      console.error('Error: Problem score must be positive');
      throw new Error('Problem score must be positive');
    }

    const problem = new Problem(id, name.trim(), description.trim(), tags, difficulty, score);
    this.problemRepository.save(problem);
    console.log(`Problem added successfully: ${name} (${id})`);
  }

  fetchProblems(
    filterStrategy: FilterStrategy = new NoFilterStrategy(),
    sortStrategy: SortStrategy = new NoSortStrategy()
  ): ProblemInfo[] {
    let problems = this.problemRepository.findAll();
    
    // Apply filters
    problems = filterStrategy.filter(problems);
    
    // Apply sorting
    problems = sortStrategy.sort(problems);

    return problems.map((problem) => this.mapToProblemInfo(problem));
  }

  solve(userId: string, problemId: string, timeTakenInMinutes: number): Problem[] {
    // Validate inputs
    if (timeTakenInMinutes < 0) {
      console.error('Error: Time taken cannot be negative');
      throw new Error('Time taken cannot be negative');
    }

    const MAX_TIME = 48 * 60; // 48 hours (2-day hackathon)
    if (timeTakenInMinutes > MAX_TIME) {
      console.error(`Error: Time taken cannot exceed ${MAX_TIME} minutes (2 days)`);
      throw new Error(`Time taken cannot exceed ${MAX_TIME} minutes`);
    }

    const user = this.userRepository.findById(userId);
    if (!user) {
      console.error(`Error: User with ID ${userId} not found`);
      throw new Error(`User with ID ${userId} not found`);
    }

    const problem = this.problemRepository.findById(problemId);
    if (!problem) {
      console.error(`Error: Problem with ID ${problemId} not found`);
      throw new Error(`Problem with ID ${problemId} not found`);
    }

    // Check if already solved
    if (user.hasSolvedProblem(problemId)) {
      console.error(`Error: User ${userId} has already solved problem ${problemId}`);
      throw new Error(`User ${userId} has already solved problem ${problemId}`);
    }

    // Calculate score using strategy
    const scoreEarned = this.scoringStrategy.calculateScore(problem, timeTakenInMinutes);

    // Create solution record
    const solutionId = this.solutionRepository.generateId();
    const solution = new Solution(solutionId, userId, problemId, timeTakenInMinutes, scoreEarned);
    this.solutionRepository.save(solution);

    // Update user
    user.addScore(scoreEarned);
    user.addSolvedProblem(problemId);

    // Update problem statistics
    problem.incrementSolvedBy();
    problem.addTimeSpent(timeTakenInMinutes);

    console.log(
      `Problem solved: User ${user.getName()} solved "${problem.getName()}" ` +
      `in ${timeTakenInMinutes} minutes and earned ${scoreEarned} points`
    );

    // Get recommendations
    const recommendations = this.recommendationStrategy.recommend(
      problem,
      this.problemRepository.findAll(),
      user.getSolvedProblemIds()
    );

    if (recommendations.length > 0) {
      console.log(`Recommended problems: ${recommendations.map((p) => p.getName()).join(', ')}`);
    }

    return recommendations;
  }

  fetchSolvedProblems(userId: string): ProblemInfo[] {
    const user = this.userRepository.findById(userId);
    if (!user) {
      console.error(`Error: User with ID ${userId} not found`);
      throw new Error(`User with ID ${userId} not found`);
    }

    const solutions = this.solutionRepository.findByUserId(userId);
    const problemIds = solutions.map((s) => s.getProblemId());

    const problems = problemIds
      .map((id) => this.problemRepository.findById(id))
      .filter((p): p is Problem => p !== undefined);

    return problems.map((problem) => this.mapToProblemInfo(problem));
  }

  displayLeaderboard(type: LeaderboardType, topN: number): UserLeaderboardEntry[] | DepartmentLeaderboardEntry[] {
    if (topN <= 0) {
      console.error('Error: topN must be a positive number');
      throw new Error('topN must be a positive number');
    }

    if (type === LeaderboardType.USER) {
      return this.getUserLeaderboard(topN);
    } else {
      return this.getDepartmentLeaderboard(topN);
    }
  }

  getTopProblemsByTag(tag: string, topN: number = 10): ProblemInfo[] {
    if (topN <= 0) {
      console.error('Error: topN must be a positive number');
      throw new Error('topN must be a positive number');
    }

    const problems = this.problemRepository.findByTag(tag);
    
    // Sort by likes in descending order
    const sorted = problems.sort((a, b) => b.getLikes() - a.getLikes());
    
    return sorted
      .slice(0, topN)
      .map((problem) => this.mapToProblemInfo(problem));
  }

  likeProblem(userId: string, problemId: string): void {
    const user = this.userRepository.findById(userId);
    if (!user) {
      console.error(`Error: User with ID ${userId} not found`);
      throw new Error(`User with ID ${userId} not found`);
    }

    const problem = this.problemRepository.findById(problemId);
    if (!problem) {
      console.error(`Error: Problem with ID ${problemId} not found`);
      throw new Error(`Problem with ID ${problemId} not found`);
    }

    if (this.problemLikeRepository.hasUserLiked(userId, problemId)) {
      console.error(`Error: User ${userId} has already liked problem ${problemId}`);
      throw new Error('User has already liked this problem');
    }

    this.problemLikeRepository.addLike(userId, problemId);
    problem.incrementLikes();
    
    console.log(`User ${user.getName()} liked problem "${problem.getName()}"`);
  }

  unlikeProblem(userId: string, problemId: string): void {
    const user = this.userRepository.findById(userId);
    if (!user) {
      console.error(`Error: User with ID ${userId} not found`);
      throw new Error(`User with ID ${userId} not found`);
    }

    const problem = this.problemRepository.findById(problemId);
    if (!problem) {
      console.error(`Error: Problem with ID ${problemId} not found`);
      throw new Error(`Problem with ID ${problemId} not found`);
    }

    if (!this.problemLikeRepository.hasUserLiked(userId, problemId)) {
      console.error(`Error: User ${userId} has not liked problem ${problemId}`);
      throw new Error('User has not liked this problem');
    }

    this.problemLikeRepository.removeLike(userId, problemId);
    // Note: We don't decrement problem likes to maintain integrity
    // In production, you might want to keep a separate counter
    
    console.log(`User ${user.getName()} unliked problem "${problem.getName()}"`);
  }

  getUserLikedProblems(userId: string): ProblemInfo[] {
    const user = this.userRepository.findById(userId);
    if (!user) {
      console.error(`Error: User with ID ${userId} not found`);
      throw new Error(`User with ID ${userId} not found`);
    }

    const likedProblemIds = this.problemLikeRepository.getUserLikes(userId);
    const problems = likedProblemIds
      .map((id) => this.problemRepository.findById(id))
      .filter((p): p is Problem => p !== undefined);

    return problems.map((problem) => this.mapToProblemInfo(problem));
  }

  private getUserLeaderboard(topN: number): UserLeaderboardEntry[] {
    const users = this.userRepository.findAll();
    
    // Sort by score descending
    const sorted = users.sort((a, b) => b.getTotalScore() - a.getTotalScore());
    
    return sorted.slice(0, topN).map((user) => ({
      userId: user.getId(),
      name: user.getName(),
      department: user.getDepartment(),
      score: user.getTotalScore(),
      solvedProblems: this.fetchSolvedProblems(user.getId())
    }));
  }

  private getDepartmentLeaderboard(topN: number): DepartmentLeaderboardEntry[] {
    const departments = this.userRepository.getAllDepartments();
    
    const departmentScores = departments.map((dept) => {
      const users = this.userRepository.findByDepartment(dept);
      const totalScore = users.reduce((sum, user) => sum + user.getTotalScore(), 0);
      
      return {
        department: dept,
        totalScore,
        userCount: users.length
      };
    });

    // Sort by total score descending
    return departmentScores
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, topN);
  }

  private mapToProblemInfo(problem: Problem): ProblemInfo {
    return {
      id: problem.getId(),
      name: problem.getName(),
      description: problem.getDescription(),
      tags: problem.getTags(),
      difficulty: problem.getDifficulty(),
      score: problem.getScore(),
      solvedByCount: problem.getSolvedByCount(),
      averageTime: problem.getAverageTime()
    };
  }
}
