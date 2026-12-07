import { BadRequestException } from '@nestjs/common';

export class TaskAlreadyDoneException extends BadRequestException {
  constructor(id: number) {
    super(`Task with id ${id} is already done`);
  }
}
