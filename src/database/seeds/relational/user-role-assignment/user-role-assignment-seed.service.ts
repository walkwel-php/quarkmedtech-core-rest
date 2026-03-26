import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ViewRayRoleEntity } from '../../../../view-ray-roles/infrastructure/persistence/relational/entities/view-ray-role.entity';
import { UserEntity } from '../../../../users/infrastructure/persistence/relational/entities/user.entity';
import { UserRoleEntity } from '../../../../granular-permissions/infrastructure/persistence/relational/entities/user-role.entity';

@Injectable()
export class UserRoleAssignmentSeedService {
  constructor(
    @InjectRepository(ViewRayRoleEntity)
    private roleRepository: Repository<ViewRayRoleEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(UserRoleEntity)
    private userRoleRepository: Repository<UserRoleEntity>,
  ) {}

  async run() {
    // Find the admin user by email
    const adminUser = await this.userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    if (!adminUser) {
      console.log('Admin user not found with email: admin@example.com');
      return;
    }

    // Find the Admin role by slug
    const adminRole = await this.roleRepository.findOne({
      where: { slug: 'admin' },
    });

    if (!adminRole) {
      console.log('Admin role not found with slug: admin');
      return;
    }

    // Check if the user-role assignment already exists
    const existingAssignment = await this.userRoleRepository.findOne({
      where: {
        user: { id: adminUser.id },
        role: { id: adminRole.id },
      },
    });

    if (existingAssignment) {
      console.log('Admin role already assigned to admin@example.com');
      return;
    }

    // Create the user-role assignment
    const userRoleAssignment = this.userRoleRepository.create({
      user: adminUser,
      role: adminRole,
    });

    await this.userRoleRepository.save(userRoleAssignment);
    console.log('Successfully assigned Admin role to admin@example.com');
  }
}
