import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyTotpDto {
  @IsString()
  @IsNotEmpty()
  token: string; // Token sent by the user

  @IsString()
  @IsNotEmpty()
  otp: string; // OTP provided by the user
}
