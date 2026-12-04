import { Injectable } from '@nestjs/common';
import { Task } from '../interfaces/task.interface';

@Injectable()
export class TasksRepository {
  private tasks: Task[] = [];

  create(task: Task): Task {
    this.tasks.push(task);
    return task;
  }

  findAll(page: number, limit: number): { data: Task[]; total: number } {
    const start = (page - 1) * limit;

    return {
      data: this.tasks.slice(start, start + limit),
      total: this.tasks.length,
    };
  }

  findOne(id: string): Task | undefined {
    return this.tasks.find((task) => task.id === id);
  }

  update(id: string, changes: Partial<Task>): Task | undefined {
    const task = this.findOne(id);

    if (!task) {
      return undefined;
    }

    Object.assign(task, changes);
    return task;
  }

  remove(id: string): Task | undefined {
    const task = this.findOne(id);

    if (!task) {
      return undefined;
    }

    this.tasks = this.tasks.filter((item) => item.id !== id);
    return task;
  }
}
