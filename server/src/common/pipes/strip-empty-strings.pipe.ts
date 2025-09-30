// server/src/common/pipes/strip-empty-strings.pipe.ts
import { Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class StripEmptyStringsPipe implements PipeTransform {
  transform(value: any) {
    if (value && typeof value === 'object') {
      for (const k of Object.keys(value)) {
        if (value[k] === '') delete value[k];
      }
    }
    return value;
  }
}
