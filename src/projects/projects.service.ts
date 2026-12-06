import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProjectDto, ownerId: number) {
    return this.prisma.project.create({
      data: { name: dto.name, ownerId },
    });
  }

  findAll() {
    return this.prisma.project.findMany({ orderBy: { id: 'asc' } });
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { tasks: true },
    });

    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found`);
    }

    return project;
  }

  async update(id: number, dto: UpdateProjectDto, user: AuthUser) {
    const project = await this.findOne(id);

    if (user.role !== 'admin' && project.ownerId !== user.sub) {
      throw new ForbiddenException('You do not have access to this project');
    }

    return this.prisma.project.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.project.delete({ where: { id } });
  }
}
