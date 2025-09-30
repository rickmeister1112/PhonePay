import { User } from '../models/User';

export class UserRepository {
  private users: Map<string, User>;
  private userIdCounter: number;

  constructor() {
    this.users = new Map();
    this.userIdCounter = 1;
  }

  generateId(): string {
    return `USER_${this.userIdCounter++}`;
  }

  save(user: User): void {
    this.users.set(user.getId(), user);
  }

  findById(userId: string): User | undefined {
    return this.users.get(userId);
  }

  findAll(): User[] {
    return Array.from(this.users.values());
  }

  findByDepartment(department: string): User[] {
    return Array.from(this.users.values()).filter(
      (user) => user.getDepartment() === department
    );
  }

  exists(userId: string): boolean {
    return this.users.has(userId);
  }

  getAllDepartments(): string[] {
    const departments = new Set<string>();
    this.users.forEach((user) => departments.add(user.getDepartment()));
    return Array.from(departments);
  }
}
