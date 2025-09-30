// server/src/hr/hr.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HrController } from './hr.controller';
import { HrService } from './hr.service';
import { Job, JobSchema } from '../jobs/schemas/job.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { Employee, EmployeeSchema } from './schemas/employee.schema';
import { EventSchema } from './schemas/event.schema';

// server/src/hr/hr.module.ts
@Module({
    controllers: [HrController],
    providers: [HrService],
    imports: [MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Job.name, schema: JobSchema },
      { name: Employee.name, schema: EmployeeSchema },
      { name: Event.name, schema: EventSchema }
    ])],


    exports: [HrService],
  })
  export class HrModule {}
  
