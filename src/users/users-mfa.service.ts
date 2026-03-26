import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { UsersService } from './users.service';

@Injectable()
export class UsersMfaService {
  constructor(
    @Inject(forwardRef(() => UsersService)) // Use forwardRef to resolve circular dependency
    private readonly usersService: UsersService,
  ) {}

  // async enableMfa(userId: string): Promise<{ otpauthUrl: string }> {
  //   const user = await this.usersService.findById(userId);
  //   if (!user) {
  //     throw new Error('User not found');
  //   }

  //   const secret = speakeasy.generateSecret({ name: 'ViewRayApp' });
  //   user.mfaSecret = secret.base32;
  //   await this.usersService.update(userId, { mfaSecret: user.mfaSecret });

  //   if (!secret.otpauth_url) {
  //     throw new Error('Failed to generate otpauth URL');
  //   }
  //   return { otpauthUrl: secret.otpauth_url }; // Ensure otpauthUrl is always defined
  // }

  // async verifyMfa(userId: string, token: string): Promise<boolean> {
  //   const user = await this.usersService.findById(userId);
  //   if (!user || !user.mfaSecret) {
  //     throw new Error('MFA not enabled for this user');
  //   }

  //   return speakeasy.totp.verify({
  //     secret: user.mfaSecret,
  //     encoding: 'base32',
  //     token,
  //   });
  // }
}
