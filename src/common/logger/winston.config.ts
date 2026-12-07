import { mkdirSync } from 'fs';
import { join } from 'path';
import { WinstonModuleOptions, utilities } from 'nest-winston';
import * as winston from 'winston';

const logsDir = join(process.cwd(), 'logs');
mkdirSync(logsDir, { recursive: true });

const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json(),
);

export const winstonConfig: WinstonModuleOptions = {
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        utilities.format.nestLike('TaskManager', {
          prettyPrint: true,
          colors: true,
        }),
      ),
    }),
    new winston.transports.File({
      filename: join(logsDir, 'error.log'),
      level: 'error',
      format: fileFormat,
    }),
    new winston.transports.File({
      filename: join(logsDir, 'combined.log'),
      format: fileFormat,
    }),
  ],
};
