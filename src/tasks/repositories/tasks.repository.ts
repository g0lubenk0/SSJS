import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { Task } from '../interfaces/task.interface';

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

  async projectExists(projectId: number): Promise<boolean> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    return project !== null;
  }
}
