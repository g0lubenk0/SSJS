import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './interfaces/task.interface';
import { TasksRepository } from './repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    const projectExists = await this.tasksRepository.projectExists(
      dto.projectId,
    );

    if (!projectExists) {
      throw new NotFoundException(
        `Project with id ${dto.projectId} not found`,
      );
    }

    return this.tasksRepository.create({
      title: dto.title,
      description: dto.description ?? null,
      priority: dto.priority,
      projectId: dto.projectId,
    });
  }

  async findAll(page: number, limit: number) {
    const { data, total } = await this.tasksRepository.findAll(page, limit);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.tasksRepository.findOne(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  async update(id: number, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.tasksRepository.update(id, dto);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  async remove(id: number): Promise<Task> {
    const task = await this.tasksRepository.remove(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return task;
  }

  async markAsDone(id: number): Promise<Task> {
    const task = await this.findOne(id);

    if (task.isDone) {
      throw new BadRequestException('Task is already done');
    }

    return (await this.tasksRepository.update(id, { isDone: true }))!;
  }
}
