import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './interfaces/task.interface';
import { TasksRepository } from './repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description ?? '',
      isDone: false,
      priority: dto.priority,
    };

    return this.tasksRepository.create(task);
  }

  findAll(page: number, limit: number) {
    const { data, total } = this.tasksRepository.findAll(page, limit);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  findOne(id: string): Task {
    const task = this.tasksRepository.findOne(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  update(id: string, dto: UpdateTaskDto): Task {
    const task = this.tasksRepository.update(id, dto);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  remove(id: string): Task {
    const task = this.tasksRepository.remove(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  markAsDone(id: string): Task {
    const task = this.findOne(id);

    if (task.isDone) {
      throw new BadRequestException('Task is already done');
    }

    return this.tasksRepository.update(id, { isDone: true })!;
  }
}
