"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripEmptyStringsPipe = void 0;
// server/src/common/pipes/strip-empty-strings.pipe.ts
const common_1 = require("@nestjs/common");
let StripEmptyStringsPipe = class StripEmptyStringsPipe {
    transform(value) {
        if (value && typeof value === 'object') {
            for (const k of Object.keys(value)) {
                if (value[k] === '')
                    delete value[k];
            }
        }
        return value;
    }
};
exports.StripEmptyStringsPipe = StripEmptyStringsPipe;
exports.StripEmptyStringsPipe = StripEmptyStringsPipe = __decorate([
    (0, common_1.Injectable)()
], StripEmptyStringsPipe);
//# sourceMappingURL=strip-empty-strings.pipe.js.map