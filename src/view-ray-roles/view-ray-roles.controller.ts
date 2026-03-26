import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  SetMetadata,
  UseInterceptors,
} from '@nestjs/common';
import { ViewRayRolesService } from './view-ray-roles.service';
import { CreateViewRayRoleDto } from './dto/create-view-ray-role.dto';
import { UpdateViewRayRoleDto } from './dto/update-view-ray-role.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ViewRayRole } from './domain/view-ray-role';
import { AuthGuard } from '@nestjs/passport';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import {
  ViewRoleQueryDto,
  ViewRoleSortField,
} from './dto/view-role-filter-options.dto';
import { createPaginatedResponse } from '../utils/base-response';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog, SkipAuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiTags('Viewrayroles')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'roles',
  version: '1',
})
export class ViewRayRolesController {
  constructor(private readonly viewRayRolesService: ViewRayRolesService) {}

  @AuditLog({
    module: 'Roles',
    entityName: '{entityName}',
    descriptionTemplate: 'Created role "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.role_name',
    impact: 'low',
  })
  @ApiCreatedResponse({ type: ViewRayRole })
  @ApiBearerAuth()
  @SetMetadata('abilities', [['add', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createViewRayRoleDto: CreateViewRayRoleDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const role = await this.viewRayRolesService.create(
        createViewRayRoleDto,
        user,
      );
      return {
        success: true,
        message: 'Role created successfully',
        data: role,
        _auditContext: {
          hadValidationIssue,
          validationMessage,
          impact: 'low',
        },
      };
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (
        error.message?.includes('already exists') ||
        error.message?.includes('duplicate') ||
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while creating the role',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @AuditLog({
    module: 'Roles',
    entityName: 'Role',
    descriptionTemplate: 'Viewed roles list',
    impact: 'low',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(ViewRayRole) })
  @SetMetadata('abilities', [['browse', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Get()
  async findAll(@CurrentUser() user: User, @Query() query: ViewRoleQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<ViewRoleSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.viewRayRolesService.findManyWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
          currentUserId: user?.id,
        });

      return createPaginatedResponse('Roles fetched successfully', items, meta);
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required') ||
        error.message?.includes('pagination')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while fetching the roles',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @AuditLog({
    module: 'Roles',
    entityName: 'Role',
    descriptionTemplate: 'Viewed deleted roles list',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(ViewRayRole) })
  @SetMetadata('abilities', [['read', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Get('deleted')
  async findDeleted(@Query() query: ViewRoleQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<ViewRoleSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.viewRayRolesService.findDeletedWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
        });

      return createPaginatedResponse(
        'Deleted roles fetched successfully',
        items,
        meta,
      );
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required') ||
        error.message?.includes('pagination')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while fetching deleted roles',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @SkipAuditLog()
  @ApiOkResponse({ type: ViewRayRole })
  @Get('stat')
  @HttpCode(HttpStatus.OK)
  async stat() {
    const roles = await this.viewRayRolesService.findAll();
    return {
      success: true,
      message: 'Stats processed successfully',
      data: roles,
    };
  }

  @AuditLog({
    module: 'Roles',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed role "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.role_name',
  })
  @ApiOkResponse({ type: ViewRayRole })
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @SetMetadata('abilities', [['read', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async findOne(@Param('id') id: string) {
    const role = await this.viewRayRolesService.findById(id, true);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return {
      success: true,
      message: 'Role fetched successfully',
      data: role,
    };
  }

  @AuditLog({
    module: 'Roles',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated role "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.role_name',
    trackChanges: true,
  })
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: ViewRayRole,
  })
  @SetMetadata('abilities', [['edit', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async update(
    @Param('id') id: string,
    @Body() updateViewRayRoleDto: UpdateViewRayRoleDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const oldRole = await this.viewRayRolesService.findById(id);

      if (!oldRole) {
        throw new NotFoundException('Role not found');
      }

      const role = await this.viewRayRolesService.update(
        id,
        updateViewRayRoleDto,
      );

      const changedFields: string[] = [];
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};

      const trackableFields = ['role_name', 'description', 'status'];

      for (const field of trackableFields) {
        const oldValue = (oldRole as any)[field];
        const newValue = (updateViewRayRoleDto as any)[field];

        if (newValue !== undefined && oldValue !== newValue) {
          changedFields.push(field);
          oldValues[field] = oldValue;
          newValues[field] = newValue;
        }
      }

      return {
        success: true,
        message: 'Role updated successfully',
        data: role,
        _auditContext: {
          changedFields,
          oldValues,
          newValues,
          changeCount: changedFields.length,
        },
      };
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('not found')) {
        throw new NotFoundException(error.message);
      }

      if (
        error.message?.includes('already exists') ||
        error.message?.includes('duplicate') ||
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while updating the role',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @AuditLog({
    module: 'Roles',
    entityName: 'Role',
    descriptionTemplate: 'Deleted role',
    idPath: 'id',
  })
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Role ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async remove(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const role = await this.viewRayRolesService.findById(id);

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      await this.viewRayRolesService.remove(id);
      return {
        success: true,
        message: 'Role deleted successfully',
      };
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('not found')) {
        throw new NotFoundException(error.message);
      }

      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while deleting the role',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @AuditLog({
    module: 'Roles',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored role "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.role_name',
  })
  @ApiOkResponse({ type: ViewRayRole })
  @ApiBearerAuth()
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Role ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async restore(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const role = await this.viewRayRolesService.restore(id);

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      return {
        success: true,
        message: 'Role restored successfully',
        data: role,
      };
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('not found')) {
        throw new NotFoundException(error.message);
      }

      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while restoring the role',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }

  @AuditLog({
    module: 'Roles',
    entityName: 'Role',
    descriptionTemplate: 'Permanently deleted role',
    idPath: 'id',
  })
  @ApiBearerAuth()
  @Delete(':id/permanent')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Role ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async hardDelete(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const role = await this.viewRayRolesService.findById(id, true);

      if (!role) {
        throw new NotFoundException('Role not found');
      }

      await this.viewRayRolesService.hardDelete(id);

      return {
        success: true,
        message: 'Role permanently deleted successfully',
      };
    } catch (error: any) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      if (error.message?.includes('not found')) {
        throw new NotFoundException(error.message);
      }

      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
        const exception = new BadRequestException(error.message);
        (exception as any)._auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };
        throw exception;
      }

      const exception = new InternalServerErrorException(
        'An error occurred while permanently deleting the role',
      );
      (exception as any)._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: 'medium',
      };
      throw exception;
    }
  }
}
