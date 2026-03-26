import {
  // common
  Injectable,
} from '@nestjs/common';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AssignDepartmentDto } from './dto/assign-department.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permission.dto';
import { AssignUserPermissionsDto } from './dto/assign-user-permission.dto';
import { GranularPermissionsRepository } from './infrastructure/persistence/granular-permissions.repository';

@Injectable()
export class GranularPermissionsService {
  constructor(
    // Dependencies here
    private readonly granularPermissionsRepository: GranularPermissionsRepository,
  ) {}

  // async assignRole(assignRoleDto: AssignRoleDto): Promise<void> {
  //   const { user_id: userId, role_id: roleId } = assignRoleDto;

  //   // Check if the user_id and role_id combination already exists
  //   const existingAssignment =
  //     await this.granularPermissionsRepository.findAssignment(userId, roleId);
  //   if (!existingAssignment) {
  //     await this.granularPermissionsRepository.assignRole(userId, roleId);
  //   }
  // }

  async assignBulkRoles(roleAssignments: AssignRoleDto[]): Promise<void> {
    const formatted = roleAssignments.map(({ user_id, role_id }) => ({
      userId: user_id,
      roleId: role_id,
    }));

    await this.granularPermissionsRepository.assignRolesBulk(formatted);
  }

  async deleteRolesByUserId(userId: string): Promise<void> {
    await this.granularPermissionsRepository.deleteRolesByUserId(userId);
  }

  async deleteUsersByRoleId(roleId: string): Promise<void> {
    await this.granularPermissionsRepository.deleteUsersByRoleId(roleId);
  }

  async assignDepartment(
    assignDepartmentDto: AssignDepartmentDto,
  ): Promise<void> {
    const { user_id: userId, department_id: departmentId } =
      assignDepartmentDto;

    // Check if the user_id and department_id combination already exists
    const existingAssignment =
      await this.granularPermissionsRepository.findAssignedDepartment(
        userId,
        departmentId,
      );
    if (!existingAssignment) {
      await this.granularPermissionsRepository.assignDepartment(
        userId,
        departmentId,
      );
    }
  }

  async assignPermissionsToRole(
    assignRolePermissionsDto: AssignRolePermissionsDto,
  ): Promise<void> {
    const { role_id: roleId, permission_label_id: permissionLabelId } =
      assignRolePermissionsDto;

    await this.granularPermissionsRepository.assignRolePermission(
      roleId,
      permissionLabelId,
    );
  }

  async assignPermissionsToUser(
    assignUserPermissionsDto: AssignUserPermissionsDto,
  ): Promise<void> {
    const { user_id: userId, permission_label_id: permissionLabelId } =
      assignUserPermissionsDto;

    await this.granularPermissionsRepository.assignUserPermission(
      userId,
      permissionLabelId,
    );
  }

  async deleteDepartmentsByUserId(userId: string): Promise<void> {
    // Assuming you have a method in the repository to delete departments by user ID
    await this.granularPermissionsRepository.deleteDepartmentsByUserId(userId);
  }

  async deleteUsersByDepartmentId(departmentId: string): Promise<void> {
    // Assuming you have a method in the repository to delete users by department ID
    await this.granularPermissionsRepository.deleteUsersByDepartmentId(
      departmentId,
    );
  }

  async deletePermissionsByRoleId(roleId: string): Promise<void> {
    // Assuming you have a method in the repository to delete permissions by role ID
    await this.granularPermissionsRepository.deletePermissionsByRoleId(roleId);
  }

  async deletePermissionsByUserId(roleId: string): Promise<void> {
    // Assuming you have a method in the repository to delete permissions by user ID
    await this.granularPermissionsRepository.deletePermissionsByUserId(roleId);
  }

  async getUserRoles(userId: string): Promise<any[]> {
    return this.granularPermissionsRepository.getUserRoles(userId);
  }

  async getRoleUsers(roleId: string): Promise<any[]> {
    return this.granularPermissionsRepository.getRoleUsers(roleId);
  }

  async getUserDepartments(userId: string): Promise<any[]> {
    // Assuming you have a method in the repository to get user departments
    return this.granularPermissionsRepository.getUserDepartments(userId);
  }

  async getDepartmentUsers(departmentId: string): Promise<any[]> {
    // Assuming you have a method in the repository to get department users
    return this.granularPermissionsRepository.getDepartmentUsers(departmentId);
  }

  async getUserPermissions(
    userId: string,
    roleNames: { id: any; name: any }[],
  ): Promise<any[]> {
    // Assuming you have a method in the repository to get user permissions
    return this.granularPermissionsRepository.getUserPermissions(
      userId,
      roleNames,
    );
  }
}
