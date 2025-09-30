"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HrModule = void 0;
// server/src/hr/hr.module.ts
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const hr_controller_1 = require("./hr.controller");
const hr_service_1 = require("./hr.service");
const job_schema_1 = require("../jobs/schemas/job.schema");
const user_schema_1 = require("../auth/schemas/user.schema");
const employee_schema_1 = require("./schemas/employee.schema");
const event_schema_1 = require("./schemas/event.schema");
// server/src/hr/hr.module.ts
let HrModule = class HrModule {
};
exports.HrModule = HrModule;
exports.HrModule = HrModule = __decorate([
    (0, common_1.Module)({
        controllers: [hr_controller_1.HrController],
        providers: [hr_service_1.HrService],
        imports: [mongoose_1.MongooseModule.forFeature([
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: job_schema_1.Job.name, schema: job_schema_1.JobSchema },
                { name: employee_schema_1.Employee.name, schema: employee_schema_1.EmployeeSchema },
                { name: Event.name, schema: event_schema_1.EventSchema }
            ])],
        exports: [hr_service_1.HrService],
    })
], HrModule);
//# sourceMappingURL=hr.module.js.map