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
  UseInterceptors,
} from '@nestjs/common';
import { ViewRayModulesService } from './view-ray-modules.service';
import { CreateViewRayModulesDto } from './dto/create-view-ray-modules.dto';
import { UpdateViewRayModulesDto } from './dto/update-view-ray-modules.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ViewRayModules } from './domain/view-ray-modules';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllViewRayModulesDto,
  ViewRayModulesSortField,
} from './dto/find-all-view-ray-modules.dto';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { createPaginatedResponse } from '../utils/base-response';
// import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { RolesGuard } from '../roles/roles.guard';
import { RoleEnum } from '../roles/roles.enum';
import { Roles } from '../roles/roles.decorator';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiBearerAuth()
@Roles(RoleEnum.admin)
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiTags('View ray modules')
@Controller({
  path: 'modules',
  version: '1',
})
export class ViewRayModulesController {
  constructor(private readonly viewRayModulesService: ViewRayModulesService) {}

  @AuditLog({
    module: 'Modules',
    entityName: '{entityName}',
    descriptionTemplate: 'Created module "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @ApiCreatedResponse({ type: ViewRayModules })
  @ApiBearerAuth()
  // @SetMetadata('abilities', [['add', 'Modules']])
  // @UseGuards(CaslAbilityGuard)
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createDto: CreateViewRayModulesDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const module = await this.viewRayModulesService.create(createDto, user);
      return {
        success: true,
        message: 'View ray module created successfully',
        data: module,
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
        'An error occurred while creating the view ray module',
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
    module: 'Modules',
    entityName: 'Modules',
    descriptionTemplate: 'Viewed modules list',
    impact: 'low',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(ViewRayModules) })
  @Get()
  // @SetMetadata('abilities', [['browse', 'Modules']])
  // @UseGuards(CaslAbilityGuard)
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllViewRayModulesDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<ViewRayModulesSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.viewRayModulesService.findManyWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
          currentUserId: user?.id,
        });

      return createPaginatedResponse(
        'View ray modules fetched successfully',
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
        'An error occurred while fetching the view ray modules',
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
    module: 'Modules',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed module "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
  })
  @ApiOkResponse({ type: ViewRayModules })
  @Get(':id')
  // @SetMetadata('abilities', [['read', 'Modules']])
  // @UseGuards(CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Module ID',
  })
  async findById(@Param('id') id: string) {
    const module = await this.viewRayModulesService.findById(id);

    if (!module) {
      throw new NotFoundException('View ray module not found');
    }

    return {
      success: true,
      message: 'View ray module fetched successfully',
      data: module,
    };
  }

  @AuditLog({
    module: 'Modules',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated view ray module "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
  })
  @ApiOkResponse({ type: ViewRayModules })
  @Patch(':id')
  // @SetMetadata('abilities', [['edit', 'Modules']])
  // @UseGuards(CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'View Ray Module ID',
  })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateViewRayModulesDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const oldModule = await this.viewRayModulesService.findById(id);

      if (!oldModule) {
        throw new NotFoundException('View ray module not found');
      }

      const module = await this.viewRayModulesService.update(id, updateDto);

      const changedFields: string[] = [];
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};

      const trackableFields = ['name', 'isVisible'];

      for (const field of trackableFields) {
        const oldValue = (oldModule as any)[field];
        const newValue = (updateDto as any)[field];

        if (newValue !== undefined && oldValue !== newValue) {
          changedFields.push(field);
          oldValues[field] = oldValue;
          newValues[field] = newValue;
        }
      }

      const response = {
        success: true,
        message: 'View ray module updated successfully',
        data: module,
        _auditContext: {
          changedFields,
          oldValues,
          newValues,
          changeCount: changedFields.length,
        },
      };

      return response;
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
        'An error occurred while updating the view ray module',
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
    module: 'Modules',
    entityName: 'Modules',
    descriptionTemplate: 'Deleted module',
    idPath: 'id', // This will come from the route parameter
  })
  @Delete(':id')
  // @SetMetadata('abilities', [['delete', 'Modules']])
  // @UseGuards(CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const module = await this.viewRayModulesService.findById(id);

      if (!module) {
        throw new NotFoundException('View ray module not found');
      }

      await this.viewRayModulesService.remove(id);

      return {
        success: true,
        message: 'View ray module deleted successfully',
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
        'An error occurred while deleting the view ray module',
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
