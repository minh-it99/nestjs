
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { hrtime } from 'process';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startTime = hrtime();
    console.log(`===========[START REQUEST]: ${req.method} ${req.originalUrl} => ${startTime} \n`);

    console.log('body: ', JSON.stringify(req.body, null, 2));
    console.log('query: ', JSON.stringify(req.query, null, 2));
    console.log('params: ', JSON.stringify(req.params, null, 2));
    console.log('headers: ', JSON.stringify(req.headers, null, 2), '\n');

    const endTime = hrtime(startTime);
    console.log(`===========[END REQUEST]: ${req.originalUrl} => ${endTime[0]}s ${endTime[1] / 1000000}ms`);

    next();
  }
}
