export abstract class GranularPermissionsRepository {
  // abstract assignRole(userId: string, roleId: string): Promise<void>;

  abstract deleteRolesByUserId(userId: string): Promise<void>;

  abstract deleteUsersByRoleId(roleId: string): Promise<void>;

  abstract findAssignment(userId: string, roleId: string): Promise<boolean>;

  abstract findAssignedDepartment(
    userId: string,
    departmentId: string,
  ): Promise<boolean>;

  abstract assignDepartment(
    userId: string,
    departmentId: string,
  ): Promise<void>;

  abstract assignRolePermission(
    roleId: string,
    permissionId: string,
  ): Promise<void>;

  abstract assignUserPermission(
    userId: string,
    permissionId: string,
  ): Promise<void>;

  abstract deleteDepartmentsByUserId(userId: string): Promise<void>;

  abstract deleteUsersByDepartmentId(departmentId: string): Promise<void>;

  abstract deletePermissionsByRoleId(roleId: string): Promise<void>;

  abstract deletePermissionsByUserId(userId: string): Promise<void>;

  abstract getUserRoles(userId: string): Promise<any[]>;

  abstract getRoleUsers(roleId: string): Promise<any[]>;

  abstract getUserDepartments(userId: string): Promise<any[]>;

  abstract getDepartmentUsers(departmentId: string): Promise<any[]>;

  abstract getUserPermissions(
    userId: string,
    roleNames: { id: any; name: any }[],
  ): Promise<any[]>;

  abstract assignRolesBulk(
    assignments: {
      userId: string;
      roleId: string;
    }[],
  ): Promise<void>;
}
