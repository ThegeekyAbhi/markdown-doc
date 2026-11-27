import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { InviteUserRole } from '../../../common/helpers/types/permission';
import { NoUrls } from '../../../common/validators/no-urls.validator';

/** Admin creates an account directly (no email/invite link needed). */
export class CreateMemberDto {
  @MinLength(2)
  @MaxLength(60)
  @IsString()
  @NoUrls()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(8)
  @MaxLength(100)
  @IsString()
  password: string;

  @IsEnum(InviteUserRole)
  role: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @IsUUID('all', { each: true })
  groupIds?: string[];
}
