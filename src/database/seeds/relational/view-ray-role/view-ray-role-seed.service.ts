import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ViewRayRoleEntity } from '../../../../view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';

@Injectable()
export class ViewRayRoleSeedService {
  constructor(
    @InjectRepository(ViewRayRoleEntity)
    private repository: Repository<ViewRayRoleEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
  ) {}

  async run() {
    // Find the first admin user to be the author of roles
    const adminUser = await this.userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    const authorId = adminUser?.id || undefined;

    const roles = [
      {
        name: 'Super Admin',
        slug: 'super-admin',
        description: 'Super administrator with full system access',
        status: 'ACTIVE' as const,
        authorId,
      },
      {
        name: 'Admin',
        slug: 'admin',
        description: 'Administrator with system management access',
        status: 'ACTIVE' as const,
        authorId,
      },
      {
        name: 'Manager',
        slug: 'manager',
        description: 'Manager with department management access',
        status: 'ACTIVE' as const,
        authorId,
      },
      {
        name: 'User',
        slug: 'user',
        description: 'Regular user with limited access',
        status: 'ACTIVE' as const,
        authorId,
      },
    ];

    for (const roleData of roles) {
      await this.repository
        .createQueryBuilder()
        .insert()
        .into(ViewRayRoleEntity)
        .values(roleData)
        .orIgnore()
        .execute();
    }
  }
}
