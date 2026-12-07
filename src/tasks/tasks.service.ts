import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { TaskAlreadyDoneException } from '../common/exceptions/task-already-done.exception';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './interfaces/task.interface';
import { TasksRepository } from './repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  async create(dto: CreateTaskDto, user: AuthUser): Promise<Task> {
    const ownerId = await this.tasksRepository.projectOwnerId(dto.projectId);

    if (ownerId === null) {
      throw new NotFoundException(
        `Project with id ${dto.projectId} not found`,
      );
    }

    this.checkOwnership(ownerId, user);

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

  async update(id: number, dto: UpdateTaskDto, user: AuthUser): Promise<Task> {
    const task = await this.tasksRepository.findOneWithProject(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    this.checkOwnership(task.project.ownerId, user);

    if (dto.projectId && dto.projectId !== task.projectId) {
      const newOwnerId = await this.tasksRepository.projectOwnerId(
        dto.projectId,
      );

      if (newOwnerId === null) {
        throw new NotFoundException(
          `Project with id ${dto.projectId} not found`,
        );
      }

      this.checkOwnership(newOwnerId, user);
    }

    return (await this.tasksRepository.update(id, dto))!;
  }

  async remove(id: number, user: AuthUser): Promise<Task> {
    const task = await this.tasksRepository.findOneWithProject(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    this.checkOwnership(task.project.ownerId, user);

    return (await this.tasksRepository.remove(id))!;
  }

  async markAsDone(id: number, user: AuthUser): Promise<Task> {
    const task = await this.tasksRepository.findOneWithProject(id);

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    this.checkOwnership(task.project.ownerId, user);

    if (task.isDone) {
      throw new TaskAlreadyDoneException(id);
    }

    return (await this.tasksRepository.update(id, { isDone: true }))!;
  }

  private checkOwnership(ownerId: number, user: AuthUser) {
    if (user.role !== 'admin' && ownerId !== user.sub) {
      throw new ForbiddenException('You do not have access to this task');
    }
  }
}
