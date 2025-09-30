import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class AdminCreateUserDto {
  @IsString() name: string;
  @IsEmail()  email: string;
  @IsString() @MinLength(6) password: string;
  @IsIn(['jobseeker','employer','admin']) role: 'jobseeker'|'employer'|'admin' = 'jobseeker';
}

export class AdminUpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsIn(['jobseeker','employer','admin']) role?: 'jobseeker'|'employer'|'admin';
  @IsOptional() @IsString() @MinLength(6) password?: string;
}
