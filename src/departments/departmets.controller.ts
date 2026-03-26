import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Headers,
  SetMetadata,
  UseInterceptors,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { DepartmetsService } from './departmets.service';
import { CreateDepartmetsDto } from './dto/create-departmets.dto';
import { UpdateDepartmetsDto } from './dto/update-departmets.dto';
import { Departmets } from './domain/departmets';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import {
  DepartmentQueryDto,
  DepartmentSortField,
} from './dto/departmet-filter-options.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { createPaginatedResponse } from '../utils/base-response';
import { AuthGuard } from '@nestjs/passport';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { RolesGuard } from '../roles/roles.guard';
import { RoleEnum } from '../roles/roles.enum';
import { Roles } from '../roles/roles.decorator';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog, SkipAuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiBearerAuth()
@Roles(RoleEnum.admin)
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiTags('Departments')
@Controller({ path: 'departments', version: '1' })
export class DepartmetsController {
  constructor(private readonly departmetsService: DepartmetsService) {}

  @AuditLog({
    module: 'Departments',
    entityName: '{entityName}',
    descriptionTemplate: 'Created department "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low', // Default low, will be overridden dynamically
  })
  @ApiCreatedResponse({ type: Departmets })
  @ApiBearerAuth()
  @SetMetadata('abilities', [['add', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Post()
  async create(
    @CurrentUser() user: User,
    @Body() createDto: CreateDepartmetsDto,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    @Headers() _headers: Record<string, string>,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const department = await this.departmetsService.create(createDto, user);
      return {
        success: true,
        message: 'Department created successfully',
        data: department,
        _auditContext: {
          hadValidationIssue,
          validationMessage,
          impact: 'low', // Successful creation without issues
        },
      };
    } catch (error: any) {
      // Check if it's a validation-related error
      if (
        error.message?.includes('already exists') ||
        error.message?.includes('duplicate') ||
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while creating the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Departments',
    entityName: 'Departments',
    descriptionTemplate: 'Viewed departments list',
    impact: 'low',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: PaginatedResponse(Departmets) })
  @Get()
  @SetMetadata('abilities', [['browse', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async findAll(@CurrentUser() user: User, @Query() query: DepartmentQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<DepartmentSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.departmetsService.findManyWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
          currentUserId: user?.id,
        });

      return createPaginatedResponse(
        'Departments fetched successfully',
        items,
        meta,
      );
    } catch (error: any) {
      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required') ||
        error.message?.includes('pagination')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
      }

      // Add audit context to the error
      error._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: hadValidationIssue ? 'high' : 'medium',
      };

      // Return a structured error response
      return {
        success: false,
        message:
          validationMessage ||
          'An error occurred while fetching the departments',
        error: error.message,
        _auditContext: error._auditContext,
      };
    }
  }

  @ApiBearerAuth()
  @AuditLog({
    module: 'Departments',
    entityName: 'Departments',
    descriptionTemplate: 'Viewed deleted departments list',
  })
  @ApiOkResponse({ type: PaginatedResponse(Departmets) })
  @Get('deleted')
  @SetMetadata('abilities', [['read', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  async findDeleted(@Query() query: DepartmentQueryDto) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const { paginationOptions, sortOptions, filterOptions } =
        extractQueryOptions<DepartmentSortField>(query, API_PAGE_LIMIT);

      const { items, meta } =
        await this.departmetsService.findDeletedWithPagination({
          filterOptions,
          sortOptions,
          paginationOptions,
        });

      return createPaginatedResponse(
        'Deleted departments fetched successfully',
        items,
        meta,
      );
    } catch (error: any) {
      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required') ||
        error.message?.includes('pagination')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;
      }

      // Add audit context to the error
      error._auditContext = {
        hadValidationIssue,
        validationMessage,
        impact: hadValidationIssue ? 'high' : 'medium',
      };

      // Return a structured error response
      return {
        success: false,
        message:
          validationMessage ||
          'An error occurred while fetching the deleted departments',
        error: error.message,
        _auditContext: error._auditContext,
      };
    }
  }

  @SkipAuditLog()
  @ApiOkResponse({ type: Departmets })
  @Get('stat')
  @HttpCode(HttpStatus.OK)
  async stat() {
    const departments = await this.departmetsService.findAll();
    return {
      success: true,
      message: 'Stats processed successfully',
      data: departments,
    };
  }

  @AuditLog({
    module: 'Departments',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed department "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
  })
  @ApiOkResponse({ type: Departmets })
  @Get(':id')
  @SetMetadata('abilities', [['read', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Department ID',
  })
  async findOne(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const department = await this.departmetsService.findById(id, true); // Include deleted records

      if (!department) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department not found',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department not found',
          error: 'Department not found',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      return {
        success: true,
        message: 'Department fetched successfully',
        data: department,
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

      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while fetching the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Departments',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated department "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
  })
  @ApiOkResponse({ type: Departmets })
  @Patch(':id')
  @SetMetadata('abilities', [['edit', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Department ID',
  })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateDepartmetsDto,
  ) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      // Get the current department data before update
      const oldDepartment = await this.departmetsService.findById(id);

      if (!oldDepartment) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department not found',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department not found',
          error: 'Department not found',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      // Perform the update
      const department = await this.departmetsService.update(id, updateDto);

      // Track changes by comparing old vs new values
      const changedFields: string[] = [];
      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};

      // Define fields to track (add more as needed)
      const trackableFields = [
        'name',
        'description',
        'status',
        'manager',
        'dept_id',
        'module_id',
      ];

      for (const field of trackableFields) {
        const oldValue = (oldDepartment as any)[field];
        const newValue = (updateDto as any)[field];

        // Check if the field was provided in the update DTO and has changed
        if (newValue !== undefined && oldValue !== newValue) {
          changedFields.push(field);
          oldValues[field] = oldValue;
          newValues[field] = newValue;
        }
      }

      // Create response with audit context for change tracking
      const response = {
        success: true,
        message: 'Department updated successfully',
        data: department,
        _auditContext: {
          changedFields,
          oldValues,
          newValues,
          changeCount: changedFields.length,
        },
      };

      return response;
    } catch (error: any) {
      // If it's already a NestJS exception, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required') ||
        error.message?.includes('duplicate') ||
        error.message?.includes('already exists')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while updating the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Departments',
    entityName: 'Department',
    descriptionTemplate: 'Deleted department',
    idPath: 'id', // This will come from the route parameter
  })
  @Delete(':id')
  @SetMetadata('abilities', [['delete', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Department ID',
  })
  async remove(@Param('id') id: string) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const department = await this.departmetsService.findById(id);

      if (!department) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department not found',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department not found',
          error: 'Department not found',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      await this.departmetsService.remove(id);

      return {
        success: true,
        message: 'Department deleted successfully',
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

      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while deleting the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Departments',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored department "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
  })
  @ApiOkResponse({ type: Departmets })
  @ApiBearerAuth()
  @Patch(':id/restore')
  @SetMetadata('abilities', [['delete', 'departments']])
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Department ID',
  })
  async restore(@Param('id') id: string, @CurrentUser() user: User) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const department = await this.departmetsService.restore(id, user);

      if (!department) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department not found',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department not found',
          error: 'Department not found',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      return {
        success: true,
        message: 'Department restored successfully',
        data: department,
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

      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while restoring the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }

  @AuditLog({
    module: 'Departments',
    entityName: 'Department',
    descriptionTemplate: 'Permanently deleted department',
    idPath: 'id', // This will come from the route parameter
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), CaslAbilityGuard)
  @Delete(':id/permanent')
  @SetMetadata('abilities', [['delete', 'departments']])
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Department ID',
  })
  async hardDelete(@Param('id') id: string, @CurrentUser() user: User) {
    let hadValidationIssue = false;
    let validationMessage = '';

    try {
      const department = await this.departmetsService.findById(id, true); // Include deleted records

      if (!department) {
        const auditContext = {
          hadValidationIssue: true,
          validationMessage: 'Department not found',
          impact: 'high',
        };

        const exception = new NotFoundException({
          success: false,
          message: 'Department not found',
          error: 'Department not found',
          _auditContext: auditContext,
        });
        (exception as any)._auditContext = auditContext;
        throw exception;
      }

      await this.departmetsService.hardDelete(id, user);

      return {
        success: true,
        message: 'Department permanently deleted successfully',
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

      // Check if it's a validation-related error
      if (
        error.message?.includes('invalid') ||
        error.message?.includes('required')
      ) {
        hadValidationIssue = true;
        validationMessage = error.message;

        const auditContext = {
          hadValidationIssue,
          validationMessage,
          impact: 'high',
        };

        const exception = new BadRequestException({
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
        message: 'An error occurred while permanently deleting the department',
        error: error.message,
        _auditContext: auditContext,
      });
      (exception as any)._auditContext = auditContext;
      throw exception;
    }
  }
}
