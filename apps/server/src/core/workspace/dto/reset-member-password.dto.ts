import { IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';

export class ResetMemberPasswordDto {
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @IsNotEmpty()
  @MinLength(8)
  @IsString()
  newPassword: string;
}
