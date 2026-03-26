import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  SetMetadata,
  UseInterceptors,
  HttpCode,
  HttpStatus,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { GranularPermissionsService } from './granular-permissions.service';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AssignDepartmentDto } from './dto/assign-department.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permission.dto';
import { AssignUserPermissionsDto } from './dto/assign-user-permission.dto';
import { ViewRayRolesService } from '../view-ray-roles/view-ray-roles.service';
import { UsersService } from '../users/users.service';
import { DepartmetsService } from '../departments/departmets.service';
import { ViewRayPermissionsService } from '../view-ray-permissions/view-ray-permissions.service';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiTags('Granularpermissions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: '',
  version: '1',
})
export class GranularPermissionsController {
  constructor(
    private readonly granularPermissionsService: GranularPermissionsService,
    private readonly viewRayRolesService: ViewRayRolesService,
    private readonly usersService: UsersService,
    private readonly departmetsService: DepartmetsService,
    private readonly viewRayPermissionsService: ViewRayPermissionsService,
  ) {}

  @AuditLog({
    module: 'Permissions',
    entityName: 'User Roles Assignment',
    descriptionTemplate: 'Assigned roles to user',
    impact: 'medium',
  })
  @Post('assign/user/roles')
  @ApiCreatedResponse({
    description: 'Assign role(s) to a user',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        user_id: {
          type: 'string',
          description: 'The ID of the user',
          example: 'user-id-123',
        },
        role_id: {
          type: 'string',
          description: 'A JSON array of role IDs',
          example: '["role-id-1", "role-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['edit', 'users']])
  @UseGuards(CaslAbilityGuard)
  async assignUserRoles(@Body() assignRoleDto: AssignRoleDto): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const userExists = await this.usersService.findById(
        assignRoleDto.user_id,
      );
      if (!userExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'User does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: 'User does not exist',
          error: 'User does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let role_ids: string[];
      try {
        role_ids = JSON.parse(assignRoleDto.role_id);
        if (!Array.isArray(role_ids)) {
          throw new Error('role_id must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing role_id JSON:', _error);
        throw new Error('Invalid JSON format for role_id');
      }

      for (const role_id of role_ids) {
        const roleExists = await this.viewRayRolesService.findById(role_id);
        if (!roleExists) {
          throw new Error(`Role with ID ${role_id} does not exist`);
        }
      }

      await this.granularPermissionsService.deleteRolesByUserId(
        assignRoleDto.user_id,
      );
      const roleAssignments = role_ids.map((role_id) => ({
        user_id: assignRoleDto.user_id,
        role_id,
      }));
      await this.granularPermissionsService.assignBulkRoles(roleAssignments);

      return {
        status: 201,
        message: 'Role(s) assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'An error occurred while assigning roles',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'Role Users Assignment',
    descriptionTemplate: 'Assigned users to role',
    impact: 'medium',
  })
  @Post('assign/role/users')
  @ApiCreatedResponse({
    description: 'Assign user(s) to a role',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        role_id: {
          type: 'string',
          description: 'The ID of the role',
          example: 'role-id-123',
        },
        user_id: {
          type: 'string',
          description: 'A JSON array of user IDs',
          example: '["user-id-1", "user-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['edit', 'roles']])
  @UseGuards(CaslAbilityGuard)
  async assignRoleUsers(@Body() assignRoleDto: AssignRoleDto): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const roleExists = await this.viewRayRolesService.findById(
        assignRoleDto.role_id,
      );
      if (!roleExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: `Role with ID ${assignRoleDto.role_id} does not exist`,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: `Role with ID ${assignRoleDto.role_id} does not exist`,
          error: `Role with ID ${assignRoleDto.role_id} does not exist`,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let user_ids: string[];
      try {
        user_ids = JSON.parse(assignRoleDto.user_id);
        if (!Array.isArray(user_ids)) {
          throw new Error('user_id must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing user_id JSON:', _error);
        throw new Error('Invalid JSON format for user_id');
      }

      await this.granularPermissionsService.deleteUsersByRoleId(
        assignRoleDto.role_id,
      );

      for (const user_id of user_ids) {
        const userExists = await this.usersService.findById(user_id);
        if (!userExists) {
          throw new Error(`User with ID ${user_id} does not exist`);
        }
      }

      const roleAssignments = user_ids.map((user_id) => ({
        user_id,
        role_id: assignRoleDto.role_id,
      }));

      await this.granularPermissionsService.assignBulkRoles(roleAssignments);

      return {
        status: 201,
        message: 'User(s) assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'An error occurred while assigning users to role',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'User Departments Assignment',
    descriptionTemplate: 'Assigned departments to user',
    impact: 'medium',
  })
  @Post('assign/user/departments')
  @ApiCreatedResponse({
    description: 'Assign department(s) to a user',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        user_id: {
          type: 'string',
          description: 'The ID of the user',
          example: 'user-id-123',
        },
        department_id: {
          type: 'string',
          description: 'A JSON array of department IDs',
          example: '["department-id-1", "department-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['edit', 'users']])
  @UseGuards(CaslAbilityGuard)
  async assignUserDepartments(
    @Body() assignDepartmentDto: AssignDepartmentDto,
  ): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      if (!assignDepartmentDto.user_id || !assignDepartmentDto.department_id) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'user_id and department_id are required',
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: 'user_id and department_id are required',
          error: 'user_id and department_id are required',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const userExists = await this.usersService.findById(
        assignDepartmentDto.user_id,
      );
      if (!userExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'User does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: 'User does not exist',
          error: 'User does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let department_ids: string[];
      try {
        department_ids = JSON.parse(assignDepartmentDto.department_id);
        if (!Array.isArray(department_ids)) {
          throw new Error('department_id must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing department_id JSON:', _error);
        throw new Error('Invalid JSON format for department_id');
      }

      for (const department_id of department_ids) {
        const departmentExists =
          await this.departmetsService.findById(department_id);
        if (!departmentExists) {
          throw new Error(`Department with ID ${department_id} does not exist`);
        }
      }

      await this.granularPermissionsService.deleteDepartmentsByUserId(
        assignDepartmentDto.user_id,
      );

      for (const department_id of department_ids) {
        await this.granularPermissionsService.assignDepartment({
          user_id: assignDepartmentDto.user_id,
          department_id,
        });
      }

      return {
        status: 201,
        message: 'Department(s) assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('required') ||
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'Failed to assign departments',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'Department Users Assignment',
    descriptionTemplate: 'Assigned users to department',
    impact: 'medium',
  })
  @Post('assign/department/users')
  @ApiCreatedResponse({
    description: 'Assign user(s) to a department',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        department_id: {
          type: 'string',
          description: 'The ID of the department',
          example: 'department-id-123',
        },
        user_id: {
          type: 'string',
          description: 'A JSON array of user IDs',
          example: '["user-id-1", "user-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['edit', 'departments']])
  @UseGuards(CaslAbilityGuard)
  async assignDepartmentUsers(
    @Body() assignDepartmentDto: AssignDepartmentDto,
  ): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const departmentExists = await this.departmetsService.findById(
        assignDepartmentDto.department_id,
      );
      if (!departmentExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: 'Department does not exist',
          error: 'Department does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let user_ids: string[];
      try {
        user_ids = JSON.parse(assignDepartmentDto.user_id);
        if (!Array.isArray(user_ids)) {
          throw new Error('user_id must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing user_id JSON:', _error);
        throw new Error('Invalid JSON format for user_id');
      }

      for (const user_id of user_ids) {
        const userExists = await this.usersService.findById(user_id);
        if (!userExists) {
          throw new Error(`User with ID ${user_id} does not exist`);
        }
      }

      await this.granularPermissionsService.deleteUsersByDepartmentId(
        assignDepartmentDto.department_id,
      );

      for (const user_id of user_ids) {
        await this.granularPermissionsService.assignDepartment({
          user_id,
          department_id: assignDepartmentDto.department_id,
        });
      }

      return {
        status: 201,
        message: 'User(s) assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'An error occurred while assigning users to department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'Role Permissions Assignment',
    descriptionTemplate: 'Assigned permissions to role',
    impact: 'high',
  })
  @Post('assign/role/permissions')
  @ApiCreatedResponse({
    description: 'Assign permissions to a role',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        role_id: { type: 'string' },
        permission_label_id: {
          type: 'string',
          description: 'A JSON array of permission label IDs',
          example: '["permission-label-id-1", "permission-label-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['edit', 'roles']])
  @UseGuards(CaslAbilityGuard)
  async assignPermissionsToRole(
    @Body() assignRolePermissionsDto: AssignRolePermissionsDto,
  ): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const roleExists = await this.viewRayRolesService.findById(
        assignRolePermissionsDto.role_id,
      );
      if (!roleExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: `Role with ID ${assignRolePermissionsDto.role_id} does not exist`,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: `Role with ID ${assignRolePermissionsDto.role_id} does not exist`,
          error: `Role with ID ${assignRolePermissionsDto.role_id} does not exist`,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let permission_ids: string[];
      try {
        permission_ids = JSON.parse(
          assignRolePermissionsDto.permission_label_id,
        );
        if (!Array.isArray(permission_ids)) {
          throw new Error('permissions must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing permissions JSON:', _error);
        throw new Error('Invalid JSON format for permissions');
      }

      for (const permission of permission_ids) {
        const permissionExists =
          await this.viewRayPermissionsService.findById(permission);
        if (!permissionExists) {
          throw new Error(`Permission with ID ${permission} does not exist`);
        }
      }

      await this.granularPermissionsService.deletePermissionsByRoleId(
        assignRolePermissionsDto.role_id,
      );
      for (const permission of permission_ids) {
        await this.granularPermissionsService.assignPermissionsToRole({
          role_id: assignRolePermissionsDto.role_id,
          permission_label_id: permission,
        });
      }

      return {
        status: 201,
        message: 'Permissions assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'An error occurred while assigning permissions to role',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'User Permissions Assignment',
    descriptionTemplate: 'Assigned permissions to user',
    impact: 'high',
  })
  @Post('assign/user/permissions')
  @ApiCreatedResponse({
    description: 'Assign permissions to a user',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        user_id: { type: 'string' },
        permission_label_id: {
          type: 'string',
          description: 'A JSON array of permission label IDs',
          example: '["permission-label-id-1", "permission-label-id-2"]',
        },
      },
    },
  })
  @SetMetadata('abilities', [['create', 'permissions']])
  @UseGuards(CaslAbilityGuard)
  async assignPermissionsToUser(
    @Body() assignUserPermissionsDto: AssignUserPermissionsDto,
  ): Promise<{
    status: number;
    message: string;
    success?: boolean;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const userExists = await this.usersService.findById(
        assignUserPermissionsDto.user_id,
      );
      if (!userExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: `User with ID ${assignUserPermissionsDto.user_id} does not exist`,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: `User with ID ${assignUserPermissionsDto.user_id} does not exist`,
          error: `User with ID ${assignUserPermissionsDto.user_id} does not exist`,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      let permission_ids: string[];
      try {
        permission_ids = JSON.parse(
          assignUserPermissionsDto.permission_label_id,
        );
        if (!Array.isArray(permission_ids)) {
          throw new Error('permissions must be a JSON array');
        }
      } catch (_error) {
        console.error('Error parsing permissions JSON:', _error);
        throw new Error('Invalid JSON format for permissions');
      }

      for (const permission of permission_ids) {
        const permissionExists =
          await this.viewRayPermissionsService.findById(permission);
        if (!permissionExists) {
          throw new Error(`Permission with ID ${permission} does not exist`);
        }
      }

      await this.granularPermissionsService.deletePermissionsByUserId(
        assignUserPermissionsDto.user_id,
      );

      for (const permission of permission_ids) {
        await this.granularPermissionsService.assignPermissionsToUser({
          user_id: assignUserPermissionsDto.user_id,
          permission_label_id: permission,
        });
      }

      return {
        status: 201,
        message: 'Permissions assigned successfully',
        success: true,
      };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          status: 404,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      if (
        error.message?.includes('Invalid JSON') ||
        error.message?.includes('must be')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
          status: 400,
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        status: 500,
        success: false,
        message: 'An error occurred while assigning permissions to user',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'User Roles',
    descriptionTemplate: 'Viewed user roles',
    impact: 'low',
  })
  @Get('user/:id/roles')
  @ApiOkResponse({
    description: 'Get roles assigned to a user',
    schema: {
      type: 'object',
      properties: {
        roles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'The ID of the user',
  })
  @SetMetadata('abilities', [['read', 'permissions']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async getRolesByUser(@Param('id') userId: string): Promise<{
    roles?: any[];
    success?: boolean;
    message?: string;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const userExists = await this.usersService.findById(userId);
      if (!userExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'User does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'User does not exist',
          error: 'User does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }
      const roles = await this.granularPermissionsService.getUserRoles(userId);
      return { roles, success: true };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        success: false,
        message: 'An error occurred while fetching user roles',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'Role Users',
    descriptionTemplate: 'Viewed role users',
    impact: 'low',
  })
  @Get('role/:id/users')
  @ApiOkResponse({
    description: 'Get users assigned to a role',
    schema: {
      type: 'object',
      properties: {
        users: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
            },
          },
        },
      },
    },
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'The ID of the role',
  })
  @SetMetadata('abilities', [['read', 'permissions']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async getUsersByRole(@Param('id') roleId: string): Promise<{
    users?: any[];
    success?: boolean;
    message?: string;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const roleExists = await this.viewRayRolesService.findById(roleId);
      if (!roleExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: `Role with ID ${roleId} does not exist`,
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: `Role with ID ${roleId} does not exist`,
          error: `Role with ID ${roleId} does not exist`,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }
      const users = await this.granularPermissionsService.getRoleUsers(roleId);
      const customResponse = users.map((user) => ({
        id: user.id,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
      }));

      return { users: customResponse, success: true };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        success: false,
        message: 'An error occurred while fetching role users',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'User Departments',
    descriptionTemplate: 'Viewed user departments',
    impact: 'low',
  })
  @Get('user/:id/departments')
  @ApiOkResponse({
    description: 'Get departments assigned to a user',
    schema: {
      type: 'object',
      properties: {
        departments: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'The ID of the user',
  })
  @SetMetadata('abilities', [['read', 'permissions']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async getDepartmentsByUser(@Param('id') userId: string): Promise<{
    departments?: any[];
    success?: boolean;
    message?: string;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const userExists = await this.usersService.findById(userId);
      if (!userExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'User does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'User does not exist',
          error: 'User does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }
      const departments =
        await this.granularPermissionsService.getUserDepartments(userId);
      return { departments, success: true };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        success: false,
        message: 'An error occurred while fetching user departments',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Permissions',
    entityName: 'Department Users',
    descriptionTemplate: 'Viewed department users',
    impact: 'low',
  })
  @Get('department/:id/users')
  @ApiOkResponse({
    description: 'Get users assigned to a department',
    schema: {
      type: 'object',
      properties: {
        users: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
            },
          },
        },
      },
    },
  })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'The ID of the department',
  })
  @SetMetadata('abilities', [['read', 'permissions']])
  @UseGuards(CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async getUsersByDepartment(@Param('id') departmentId: string): Promise<{
    users?: any[];
    success?: boolean;
    message?: string;
    error?: string;
    _auditContext?: any;
  }> {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const departmentExists =
        await this.departmetsService.findById(departmentId);
      if (!departmentExists) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department does not exist',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department does not exist',
          error: 'Department does not exist',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }
      const users =
        await this.granularPermissionsService.getDepartmentUsers(departmentId);
      const customResponse = users.map((user) => ({
        id: user.id,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
      }));

      return { users: customResponse, success: true };
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('does not exist')) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: validationMessage,
          error: error.message,
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      const auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };

      const exception = new InternalServerErrorException({
        success: false,
        message: 'An error occurred while fetching department users',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }
}
