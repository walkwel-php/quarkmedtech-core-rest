import {
  BadRequestException,
  NotFoundException,
  ConflictException,
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  SetMetadata,
  UseInterceptors,
} from '@nestjs/common';
import { WarehousesService } from './warehouses.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Warehouse } from './domain/warehouse';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllWarehousesDto,
  WarehousesSortField,
} from './dto/find-all-warehouses.dto';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import {
  createPaginatedResponse,
  createResponse,
} from '../utils/base-response';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiTags('Warehouses')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'warehouses',
  version: '1',
})
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate: 'Created warehouse "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Warehouse,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createWarehouseDto: CreateWarehouseDto,
  ) {
    const created = await this.warehousesService.create(
      createWarehouseDto,
      user,
    );

    return createResponse('Warehouses created successfully', created);
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: 'Warehouses',
    descriptionTemplate: 'Viewed warehouse list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Warehouse),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllWarehousesDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<WarehousesSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.warehousesService.findManyWithPagination(
      {
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      },
    );

    return createPaginatedResponse(
      'Warehouses fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed warehouse "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Warehouse,
  })
  async findById(@Param('id') id: string) {
    const item = await this.warehousesService.findById(id);

    if (!item) {
      throw new NotFoundException('Warehouse not found');
    }

    return createResponse('Warehouses fetched successfully', item);
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated warehouse "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Warehouse,
  })
  update(
    @Param('id') id: string,
    @Body() updateWarehouseDto: UpdateWarehouseDto,
  ) {
    return this.updateById(id, updateWarehouseDto);
  }

  private async updateById(id: string, updateWarehouseDto: UpdateWarehouseDto) {
    const previous = await this.warehousesService.findById(id);
    if (!previous) {
      throw new NotFoundException('Warehouse not found');
    }

    const updated = await this.warehousesService.update(id, updateWarehouseDto);
    if (!updated) {
      throw new BadRequestException('Unable to update warehouse');
    }

    const changedFields = Object.keys(updateWarehouseDto).filter((field) => {
      const newValue = (updateWarehouseDto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('Warehouses updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted warehouse "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.warehousesService.findById(id);
    if (!existing) {
      throw new NotFoundException('Warehouse not found');
    }

    await this.warehousesService.remove(id);

    return {
      ...createResponse('Warehouses deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored warehouse "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.warehousesService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore warehouse');
    }

    return {
      ...createResponse('Warehouses restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Warehouses',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted warehouse "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'warehouses']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.warehousesService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Warehouse not found');
    }

    return {
      ...createResponse('Warehouses permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
