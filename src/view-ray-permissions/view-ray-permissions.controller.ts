import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  InternalServerErrorException,
  NotFoundException,
  SetMetadata,
  UseInterceptors,
} from '@nestjs/common';
import { ViewRayPermissionsService } from './view-ray-permissions.service';
import { CreateViewRayPermissionDto } from './dto/create-view-ray-permission.dto';
import { UpdateViewRayPermissionDto } from './dto/update-view-ray-permission.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ViewRayPermission } from './domain/view-ray-permission';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import {
  PermissionQueryDto,
  PermissionSortField,
} from './dto/permission-filter-options.dto';
import { createPaginatedResponse } from '../utils/base-response';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiTags('Viewraypermissions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'permissions',
  version: '1',
})
export class ViewRayPermissionsController {
  constructor(
    private readonly viewRayPermissionsService: ViewRayPermissionsService,
  ) {}

  @AuditLog({
    module: 'Permission',
    entityName: '{entityName}',
    descriptionTemplate: 'Created permission "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.permission_name',
    impact: 'low',
  })
  @ApiCreatedResponse({ type: ViewRayPermission })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @SetMetadata('abilities', [['add', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createViewRayPermissionDto: CreateViewRayPermissionDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const permission = await this.viewRayPermissionsService.create(
        createViewRayPermissionDto,
        user,
      );
      return {
        success: true,
        message: 'Permission created successfully',
        data: permission,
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
        'An error occurred while creating the permission',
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
    module: 'Permission',
    entityName: 'Permission',
    descriptionTemplate: 'Viewed permissions list',
    impact: 'low',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(ViewRayPermission) })
  @SetMetadata('abilities', [['read', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Get()
  async findAll(@CurrentUser() user: User, @Query() query: PermissionQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<PermissionSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.viewRayPermissionsService.findManyWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
          currentUserId: user?.id,
        });

      return createPaginatedResponse(
        'Permissions fetched successfully',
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
        'An error occurred while fetching the permissions',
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
    module: 'Permission',
    entityName: 'Permission',
    descriptionTemplate: 'Viewed deleted permissions list',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(ViewRayPermission) })
  @SetMetadata('abilities', [['read', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Get('deleted')
  async findDeleted(@Query() query: PermissionQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<PermissionSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.viewRayPermissionsService.findDeletedWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
        });

      return createPaginatedResponse(
        'Deleted permissions fetched successfully',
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
        'An error occurred while fetching deleted permissions',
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
    module: 'Permission',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed permission "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.permission_name',
  })
  @Get(':id')
  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: ViewRayPermission,
  })
  @SetMetadata('abilities', [['read', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async findById(@Param('id') id: string) {
    const permission = await this.viewRayPermissionsService.findById(id);

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return {
      success: true,
      message: 'Permission fetched successfully',
      data: permission,
    };
  }

  @AuditLog({
    module: 'Permission',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated permission "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.permission_name',
    trackChanges: true,
  })
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: ViewRayPermission,
  })
  @SetMetadata('abilities', [['edit', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async update(
    @Param('id') id: string,
    @Body() updateViewRayPermissionDto: UpdateViewRayPermissionDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const oldPermission = await this.viewRayPermissionsService.findById(id);

      if (!oldPermission) {
        throw new NotFoundException('Permission not found');
      }

      const permission_label = await this.viewRayPermissionsService.update(
        id,
        updateViewRayPermissionDto,
      );

      const changedFields: string[] = [];
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};

      const trackableFields = [
        'permission_name',
        'description',
        'module_name',
        'action',
      ];

      for (const field of trackableFields) {
        const oldValue = (oldPermission as any)[field];
        const newValue = (updateViewRayPermissionDto as any)[field];

        if (newValue !== undefined && oldValue !== newValue) {
          changedFields.push(field);
          oldValues[field] = oldValue;
          newValues[field] = newValue;
        }
      }

      return {
        success: true,
        message: 'Permission label updated successfully',
        data: permission_label,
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
        'An error occurred while updating the permission',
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
    module: 'Permission',
    entityName: 'Permission',
    descriptionTemplate: 'Deleted permission',
    idPath: 'id',
  })
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Permission ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async remove(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const permission = await this.viewRayPermissionsService.findById(id);

      if (!permission) {
        throw new NotFoundException('Permission not found');
      }

      await this.viewRayPermissionsService.remove(id);
      return {
        success: true,
        message: 'Permission deleted successfully',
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
        'An error occurred while deleting the permission',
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
    module: 'Permission',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored permission "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.permission_name',
  })
  @ApiOkResponse({ type: ViewRayPermission })
  @ApiBearerAuth()
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Permission ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async restore(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const permission = await this.viewRayPermissionsService.restore(id);

      if (!permission) {
        throw new NotFoundException('Permission not found');
      }

      return {
        success: true,
        message: 'Permission restored successfully',
        data: permission,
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
        'An error occurred while restoring the permission',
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
    module: 'Permission',
    entityName: 'Permission',
    descriptionTemplate: 'Permanently deleted permission',
    idPath: 'id',
  })
  @ApiBearerAuth()
  @Delete(':id/permanent')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Permission ID',
  })
  @SetMetadata('abilities', [['delete', 'roles']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  async hardDelete(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const permission = await this.viewRayPermissionsService.findById(id);

      if (!permission) {
        throw new NotFoundException('Permission not found');
      }

      await this.viewRayPermissionsService.hardDelete(id);

      return {
        success: true,
        message: 'Permission permanently deleted successfully',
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
        'An error occurred while permanently deleting the permission',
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
