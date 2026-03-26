import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GranularPermissionsEntity } from '../entities/granular-permissions.entity';
import { RoleUserEntity } from '../entities/role-users.entity';
import { UserRoleEntity } from '../entities/user-role.entity';
import { UserDepartmentEntity } from '../entities/user-departments.entity';
import { UserAssignedDepartmentEntity } from '../entities/user-assigned-department.entity';
import { GranularPermissionsRepository } from '../../granular-permissions.repository';
import { ViewRayPermissionEntity } from '../../../../../view-ray-permissions/infrastructure/persistence/relational/entities/view-ray-permission.entity';
import { UserPermissionEntity } from '../entities/user-permission.entity';
import { RolePermissionEntity } from '../entities/role-permission.entity';

@Injectable()
export class GranularPermissionsRelationalRepository
  implements GranularPermissionsRepository
{
  constructor(
    @InjectRepository(GranularPermissionsEntity)
    private readonly granularPermissionsRepository: Repository<GranularPermissionsEntity>,

    @InjectRepository(RoleUserEntity)
    private readonly roleUserRepository: Repository<RoleUserEntity>,

    @InjectRepository(UserDepartmentEntity)
    private readonly userDepartmentRepository: Repository<UserDepartmentEntity>,

    @InjectRepository(UserRoleEntity)
    private readonly userRoleRepository: Repository<UserRoleEntity>,

    @InjectRepository(UserAssignedDepartmentEntity)
    private readonly userAssignedDepartmentRepository: Repository<UserAssignedDepartmentEntity>,

    @InjectRepository(ViewRayPermissionEntity)
    private readonly viewRayPermissionRepository: Repository<ViewRayPermissionEntity>,

    @InjectRepository(UserPermissionEntity)
    private readonly userPermissionRepository: Repository<UserPermissionEntity>,

    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>,
  ) {}

  // async assignRole(userId: string, roleId: string): Promise<void> {
  //   const roleUser = new RoleUserEntity();
  //   roleUser.user_id = userId;
  //   roleUser.role_id = roleId;

  //   await this.roleUserRepository.save(roleUser);
  // }

  async assignRolesBulk(
    roleAssignments: { userId: string; roleId: string }[],
  ): Promise<void> {
    const entities = roleAssignments.map((item) => {
      const roleUser = new RoleUserEntity();
      roleUser.user_id = item.userId;
      roleUser.role_id = item.roleId;
      return roleUser;
    });

    await this.roleUserRepository.save(entities);
  }

  async deleteRolesByUserId(userId: string): Promise<void> {
    await this.roleUserRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_role_user')
      .where('user_id = :userId', { userId })
      .execute();
  }

  async deleteUsersByRoleId(roleId: string): Promise<void> {
    await this.roleUserRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_role_user')
      .where('role_id = :roleId', { roleId })
      .execute();
  }

  async findAssignment(userId: string, roleId: string): Promise<boolean> {
    const assignment = await this.roleUserRepository
      .createQueryBuilder('view_ray_role_user')
      .where('view_ray_role_user.user_id = :userId', { userId })
      .andWhere('view_ray_role_user.role_id = :roleId', { roleId })
      .getOne();

    return !!assignment; // Return true if the assignment exists, otherwise false
  }

  async getUserRoles(userId: string): Promise<any[]> {
    const roles = await this.userRoleRepository
      .createQueryBuilder('view_ray_role_user')
      .leftJoinAndSelect('view_ray_role_user.role', 'role') // Use the relation name
      .where('view_ray_role_user.user_id = :userId', { userId })
      .getMany();

    return roles.map((roleUser) => roleUser.role); // Return the role entity
  }

  async getRoleUsers(roleId: string): Promise<any[]> {
    const roles = await this.userRoleRepository
      .createQueryBuilder('view_ray_role_user')
      .leftJoinAndSelect('view_ray_role_user.user', 'user') // Use the relation name
      .where('view_ray_role_user.role_id = :roleId', { roleId })
      .getMany();

    return roles.map((roleUser) => roleUser.user); // Return the user entity
  }

  async assignDepartment(userId: string, departmentId: string): Promise<void> {
    if (!userId || !departmentId) {
      throw new Error('userId and departmentId must be provided');
    }

    const userDepartment = new UserDepartmentEntity();
    userDepartment.user_id = userId;
    userDepartment.department_id = departmentId;

    await this.userDepartmentRepository.save(userDepartment);
  }

  async assignRolePermission(
    roleId: string,
    permissionLabelId: string,
  ): Promise<void> {
    if (!roleId || !permissionLabelId) {
      throw new Error('roleId and permissionLabelId must be provided');
    }
    await this.granularPermissionsRepository
      .createQueryBuilder()
      .insert()
      .into('view_ray_role_permission') // Reference the RolePermissionEntity table
      .values({
        role: { id: roleId },
        permission: { id: permissionLabelId },
      })
      .execute();
  }

  async assignUserPermission(
    userId: string,
    permissionLabelId: string,
  ): Promise<void> {
    await this.granularPermissionsRepository
      .createQueryBuilder()
      .insert()
      .into('view_ray_user_permission') // Reference the UserPermissionEntity table
      .values({ user_id: userId, permission_label_id: permissionLabelId })
      .execute();
  }

  async getUserDepartments(userId: string): Promise<any[]> {
    const departments = await this.userAssignedDepartmentRepository
      .createQueryBuilder('view_ray_user_department')
      .leftJoinAndSelect('view_ray_user_department.department', 'department') // Use the relation name
      .where('view_ray_user_department.user_id = :userId', { userId })
      .getMany();

    return departments.map((userDepartment) => userDepartment.department); // Return the department entity
  }

  async getDepartmentUsers(departmentId: string): Promise<any[]> {
    const users = await this.userAssignedDepartmentRepository
      .createQueryBuilder('view_ray_user_department')
      .leftJoinAndSelect('view_ray_user_department.user', 'user') // Use the relation name
      .where('view_ray_user_department.department_id = :departmentId', {
        departmentId,
      })
      .getMany();

    return users.map((userDepartment) => userDepartment.user); // Return the user entity
  }

  async deleteDepartmentsByUserId(userId: string): Promise<void> {
    await this.userDepartmentRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_user_department')
      .where('user_id = :userId', { userId })
      .execute();
  }

  async deletePermissionsByRoleId(roleId: string): Promise<void> {
    await this.granularPermissionsRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_role_permission')
      .where('role_id = :roleId', { roleId })
      .execute();
  }

  async deletePermissionsByUserId(userId: string): Promise<void> {
    await this.granularPermissionsRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_user_permission')
      .where('user_id = :userId', { userId })
      .execute();
  }

  async deleteUsersByDepartmentId(departmentId: string): Promise<void> {
    await this.userDepartmentRepository
      .createQueryBuilder()
      .delete()
      .from('view_ray_user_department')
      .where('department_id = :departmentId', { departmentId })
      .execute();
  }

  async findAssignedDepartment(
    userId: string,
    departmentId: string,
  ): Promise<boolean> {
    const assignment = await this.userDepartmentRepository
      .createQueryBuilder('view_ray_user_department')
      .where('view_ray_user_department.user_id = :userId', { userId })
      .andWhere('view_ray_user_department.department_id = :departmentId', {
        departmentId,
      })
      .getOne();

    return !!assignment; // Return true if the assignment exists, otherwise false
  }

  async getUserPermissions(
    userId: string,
    roleNames: { id: any; name: any }[],
  ): Promise<any[]> {
    const userPermissions = await this.userPermissionRepository
      .createQueryBuilder('view_ray_user_permission')
      .leftJoinAndSelect('view_ray_user_permission.permission', 'permission')
      .where('view_ray_user_permission.user_id = :userId', { userId })
      .getMany();

    const roleIds = roleNames.map((role) => role.id);
    if (roleIds.length === 0) {
      return userPermissions.map((up) => up.permission);
    }
    const rolePermissions = await this.rolePermissionRepository
      .createQueryBuilder('view_ray_role_permission')
      .leftJoinAndSelect('view_ray_role_permission.permission', 'permission')
      .where('view_ray_role_permission.role_id IN (:...roleIds)', {
        roleIds,
      })
      .getMany();

    const allPermissions = [
      ...userPermissions.map((up) => up.permission),
      ...rolePermissions.map((rp) => rp.permission),
    ];

    return allPermissions;
  }
}
