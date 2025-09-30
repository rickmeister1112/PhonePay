import { Difficulty, LeaderboardType } from './models/enums';
import { UserRepository } from './repositories/UserRepository';
import { ProblemRepository } from './repositories/ProblemRepository';
import { SolutionRepository } from './repositories/SolutionRepository';
import { ProblemLikeRepository } from './repositories/ProblemLikeRepository';
import { HackathonService } from './services/HackathonService';
import {
  BasicScoringStrategy,
  TimeBasedScoringStrategy
} from './strategies/ScoringStrategy';
import {
  DifficultyFilterStrategy,
  TagFilterStrategy,
  CompositeFilterStrategy
} from './strategies/FilterStrategy';
import {
  ScoreSortStrategy,
  DifficultySortStrategy,
  SolvedByCountSortStrategy
} from './strategies/SortStrategy';
import {
  TagBasedRecommendationStrategy,
  HybridRecommendationStrategy
} from './strategies/RecommendationStrategy';

class HackathonPlatformDriver {
  private service: HackathonService;

  constructor() {
    // Initialize repositories
    const userRepo = new UserRepository();
    const problemRepo = new ProblemRepository();
    const solutionRepo = new SolutionRepository();
    const problemLikeRepo = new ProblemLikeRepository();

    // Initialize strategies
    const scoringStrategy = new TimeBasedScoringStrategy(120);
    const recommendationStrategy = new TagBasedRecommendationStrategy(5);

    // Initialize service
    this.service = new HackathonService(
      userRepo,
      problemRepo,
      solutionRepo,
      problemLikeRepo,
      scoringStrategy,
      recommendationStrategy
    );

    this.initializeProblems();
  }

  private initializeProblems(): void {
    console.log('\n========== INITIALIZING PROBLEMS ==========\n');

    // Add sample problems
    this.service.addProblem(
      'P1',
      'Two Sum',
      'Find two numbers that add up to target',
      ['array', 'hash-table'],
      Difficulty.EASY,
      100
    );

    this.service.addProblem(
      'P2',
      'Binary Search',
      'Implement binary search algorithm',
      ['array', 'binary-search'],
      Difficulty.EASY,
      100
    );

    this.service.addProblem(
      'P3',
      'Merge Intervals',
      'Merge overlapping intervals',
      ['array', 'sorting'],
      Difficulty.MEDIUM,
      200
    );

    this.service.addProblem(
      'P4',
      'LRU Cache',
      'Design and implement an LRU cache',
      ['design', 'hash-table', 'linked-list'],
      Difficulty.MEDIUM,
      250
    );

    this.service.addProblem(
      'P5',
      'Word Ladder',
      'Find shortest transformation sequence',
      ['graph', 'bfs'],
      Difficulty.HARD,
      300
    );

    this.service.addProblem(
      'P6',
      'Longest Palindrome',
      'Find longest palindromic substring',
      ['string', 'dynamic-programming'],
      Difficulty.MEDIUM,
      200
    );

    this.service.addProblem(
      'P7',
      'Coin Change',
      'Find minimum coins for amount',
      ['dynamic-programming', 'array'],
      Difficulty.MEDIUM,
      200
    );

    this.service.addProblem(
      'P8',
      'N-Queens',
      'Place N queens on NxN board',
      ['backtracking', 'recursion'],
      Difficulty.HARD,
      350
    );

    this.service.addProblem(
      'P9',
      'Valid Parentheses',
      'Check if parentheses are valid',
      ['stack', 'string'],
      Difficulty.EASY,
      100
    );

    this.service.addProblem(
      'P10',
      'Design Twitter',
      'Design a simplified Twitter',
      ['design', 'hash-table', 'heap'],
      Difficulty.HARD,
      400
    );
  }

  run(): void {
    try {
      console.log('\n========== PHONEPE HACKATHON PLATFORM ==========\n');

      // 1. Register Users
      console.log('\n========== REGISTERING USERS ==========\n');
      const user1 = this.service.addUser('Alice Kumar', 'Engineering');
      const user2 = this.service.addUser('Bob Sharma', 'Engineering');
      const user3 = this.service.addUser('Charlie Patel', 'Data Science');
      const user4 = this.service.addUser('Diana Roy', 'Data Science');
      const user5 = this.service.addUser('Eve Gupta', 'Product');

      // 2. Fetch Problems with Filtering and Sorting
      console.log('\n========== FETCHING PROBLEMS (EASY, SORTED BY SCORE) ==========\n');
      const easyProblems = this.service.fetchProblems(
        new DifficultyFilterStrategy(Difficulty.EASY),
        new ScoreSortStrategy(false)
      );
      this.displayProblems(easyProblems);

      console.log('\n========== FETCHING PROBLEMS (TAG: dynamic-programming) ==========\n');
      const dpProblems = this.service.fetchProblems(
        new TagFilterStrategy('dynamic-programming'),
        new ScoreSortStrategy(false)
      );
      this.displayProblems(dpProblems);

      console.log('\n========== FETCHING ALL PROBLEMS (SORTED BY DIFFICULTY) ==========\n');
      const allProblems = this.service.fetchProblems(
        undefined,
        new DifficultySortStrategy(true)
      );
      this.displayProblems(allProblems.slice(0, 5)); // Show first 5

      // 3. Simulate solving problems
      console.log('\n========== SOLVING PROBLEMS ==========\n');
      
      // Alice solves problems
      this.service.solve(user1, 'P1', 25);
      this.service.solve(user1, 'P3', 45);
      this.service.solve(user1, 'P5', 90);
      this.service.solve(user1, 'P7', 60);

      // Bob solves problems
      this.service.solve(user2, 'P1', 30);
      this.service.solve(user2, 'P2', 20);
      this.service.solve(user2, 'P3', 50);

      // Charlie solves problems
      this.service.solve(user3, 'P1', 35);
      this.service.solve(user3, 'P4', 70);
      this.service.solve(user3, 'P8', 110);

      // Diana solves problems
      this.service.solve(user4, 'P2', 15);
      this.service.solve(user4, 'P6', 55);
      this.service.solve(user4, 'P7', 65);

      // Eve solves problems
      this.service.solve(user5, 'P1', 40);
      this.service.solve(user5, 'P9', 10);

      // 4. Fetch Solved Problems for a User
      console.log('\n========== ALICE\'S SOLVED PROBLEMS ==========\n');
      const aliceSolved = this.service.fetchSolvedProblems(user1);
      this.displayProblems(aliceSolved);

      // 5. Fetch problems with statistics
      console.log('\n========== PROBLEMS WITH STATISTICS ==========\n');
      const problemsWithStats = this.service.fetchProblems();
      const popularProblems = problemsWithStats.filter((p) => p.solvedByCount > 0);
      console.log('Problems that have been solved:');
      popularProblems.forEach((p) => {
        console.log(
          `  ${p.name}: Solved by ${p.solvedByCount} users, ` +
          `Avg time: ${p.averageTime} mins, Score: ${p.score}`
        );
      });

      // 6. Display User Leaderboard
      console.log('\n========== USER LEADERBOARD (TOP 5) ==========\n');
      const userLeaderboard = this.service.displayLeaderboard(LeaderboardType.USER, 5) as any[];
      userLeaderboard.forEach((entry: any, index: number) => {
        console.log(
          `${index + 1}. ${entry.name} (${entry.department}) - ` +
          `Score: ${entry.score}, Problems Solved: ${entry.solvedProblems.length}`
        );
        console.log(`   Solved: ${entry.solvedProblems.map((p: any) => p.name).join(', ')}`);
      });

      // 7. Display Department Leaderboard
      console.log('\n========== DEPARTMENT LEADERBOARD (TOP 3) ==========\n');
      const deptLeaderboard = this.service.displayLeaderboard(LeaderboardType.DEPARTMENT, 3) as any[];
      deptLeaderboard.forEach((entry: any, index: number) => {
        console.log(
          `${index + 1}. ${entry.department} - ` +
          `Total Score: ${entry.totalScore}, Members: ${entry.userCount}`
        );
      });

      // 8. Demonstrate extensibility - Change scoring strategy
      console.log('\n========== TESTING BASIC SCORING STRATEGY ==========\n');
      const basicStrategy = new BasicScoringStrategy();
      const serviceWithBasicScoring = new HackathonService(
        new UserRepository(),
        new ProblemRepository(),
        new SolutionRepository(),
        new ProblemLikeRepository(),
        basicStrategy,
        new TagBasedRecommendationStrategy(5)
      );
      
      const testUser = serviceWithBasicScoring.addUser('Test User', 'Testing');
      serviceWithBasicScoring.addProblem(
        'TEST1',
        'Test Problem',
        'Test',
        ['test'],
        Difficulty.EASY,
        100
      );
      serviceWithBasicScoring.solve(testUser, 'TEST1', 120);
      console.log('Basic scoring awards fixed score regardless of time');

      // 9. Like problems and get top liked problems
      console.log('\n========== LIKING PROBLEMS ==========\n');
      this.service.likeProblem(user1, 'P1');
      this.service.likeProblem(user2, 'P1');
      this.service.likeProblem(user3, 'P1');
      this.service.likeProblem(user4, 'P1');
      this.service.likeProblem(user5, 'P1');
      
      this.service.likeProblem(user1, 'P3');
      this.service.likeProblem(user2, 'P3');
      this.service.likeProblem(user3, 'P3');
      
      this.service.likeProblem(user1, 'P7');
      this.service.likeProblem(user2, 'P7');
      this.service.likeProblem(user3, 'P7');
      this.service.likeProblem(user4, 'P7');
      this.service.likeProblem(user5, 'P7');
      
      this.service.likeProblem(user1, 'P6');
      this.service.likeProblem(user2, 'P6');

      console.log('\n========== TOP LIKED PROBLEMS (TAG: dynamic-programming) ==========\n');
      const topLiked = this.service.getTopProblemsByTag('dynamic-programming', 5);
      topLiked.forEach((p, index) => {
        console.log(`${index + 1}. ${p.name} - ${p.score} points`);
      });

      // Show user liked problems
      console.log('\n========== ALICE\'S LIKED PROBLEMS ==========\n');
      const aliceLiked = this.service.getUserLikedProblems(user1);
      console.log(`Alice has liked ${aliceLiked.length} problems:`);
      aliceLiked.forEach((p) => {
        console.log(`  - ${p.name}`);
      });

      // 10. Demonstrate error handling
      console.log('\n========== TESTING ERROR HANDLING ==========\n');
      try {
        this.service.addUser('', 'Engineering');
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.solve(user1, 'P1', 30); // Already solved
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.solve('INVALID_USER', 'P1', 30);
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.likeProblem(user1, 'P1'); // Already liked
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.addProblem('P_BAD', '', 'Desc', ['tag'], Difficulty.EASY, 100);
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.addProblem('P_BAD2', 'Test', 'Desc', [], Difficulty.EASY, 100);
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      try {
        this.service.addProblem('P_BAD3', 'Test', 'Desc', ['tag'], Difficulty.EASY, -10);
      } catch (error) {
        console.log(`✓ Error caught: ${(error as Error).message}`);
      }

      console.log('\n========== DEMO COMPLETED SUCCESSFULLY ==========\n');
    } catch (error) {
      console.error('Error during execution:', error);
    }
  }

  private displayProblems(problems: any[]): void {
    problems.forEach((p) => {
      console.log(
        `  [${p.difficulty}] ${p.name} (${p.score} pts) - ` +
        `Tags: ${p.tags.join(', ')}`
      );
    });
  }
}

// Run the driver
const driver = new HackathonPlatformDriver();
driver.run();
