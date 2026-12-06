import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { Task } from '../interfaces/task.interface';

export type TaskWithProjectOwner = Prisma.TaskGetPayload<{
  include: { project: { select: { ownerId: true } } };
}>;

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.TaskUncheckedCreateInput): Promise<Task> {
    return this.prisma.task.create({ data });
  }

  async findAll(
    page: number,
    limit: number,
  ): Promise<{ data: Task[]; total: number }> {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.task.count(),
    ]);

    return { data, total };
  }

  findOne(id: number): Promise<Task | null> {
    return this.prisma.task.findUnique({ where: { id } });
  }

  findOneWithProject(id: number): Promise<TaskWithProjectOwner | null> {
    return this.prisma.task.findUnique({
      where: { id },
      include: { project: { select: { ownerId: true } } },
    });
  }

  async update(
    id: number,
    data: Prisma.TaskUncheckedUpdateInput,
  ): Promise<Task | null> {
    const task = await this.findOne(id);

    if (!task) {
      return null;
    }

    return this.prisma.task.update({ where: { id }, data });
  }

  async remove(id: number): Promise<Task | null> {
    const task = await this.findOne(id);

    if (!task) {
      return null;
    }

    return this.prisma.task.delete({ where: { id } });
  }

  async projectOwnerId(projectId: number): Promise<number | null> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { ownerId: true },
    });

    return project?.ownerId ?? null;
  }
}
