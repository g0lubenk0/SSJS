import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './interfaces/task.interface';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description ?? '',
      isDone: false,
      priority: dto.priority,
    };

    this.tasks.push(task);
    return task;
  }

  findAll(page: number, limit: number) {
    const start = (page - 1) * limit;
    const data = this.tasks.slice(start, start + limit);

    return {
      data,
      total: this.tasks.length,
      page,
      limit,
    };
  }

  findOne(id: string): Task {
    const task = this.tasks.find((item) => item.id === id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  update(id: string, dto: UpdateTaskDto): Task {
    const task = this.findOne(id);
    Object.assign(task, dto);
    return task;
  }

  remove(id: string): Task {
    const task = this.findOne(id);
    this.tasks = this.tasks.filter((item) => item.id !== id);
    return task;
  }
}
