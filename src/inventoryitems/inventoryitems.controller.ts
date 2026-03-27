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
import { InventoryitemsService } from './inventoryitems.service';
import { CreateInventoryitemDto } from './dto/create-inventoryitem.dto';
import { UpdateInventoryitemDto } from './dto/update-inventoryitem.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Inventoryitem } from './domain/inventoryitem';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllInventoryitemsDto,
  InventoryitemsSortField,
} from './dto/find-all-inventoryitems.dto';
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
@ApiTags('Inventoryitems')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'inventoryitems',
  version: '1',
})
export class InventoryitemsController {
  constructor(private readonly inventoryitemsService: InventoryitemsService) {}

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate: 'Created inventoryitem "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Inventoryitem,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createInventoryitemDto: CreateInventoryitemDto,
  ) {
    const created = await this.inventoryitemsService.create(
      createInventoryitemDto,
      user,
    );

    return createResponse('Inventoryitems created successfully', created);
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: 'Inventoryitems',
    descriptionTemplate: 'Viewed inventoryitem list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Inventoryitem),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllInventoryitemsDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<InventoryitemsSortField>(query, API_PAGE_LIMIT);

    const { items, meta } =
      await this.inventoryitemsService.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      'Inventoryitems fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed inventoryitem "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Inventoryitem,
  })
  async findById(@Param('id') id: string) {
    const item = await this.inventoryitemsService.findById(id);

    if (!item) {
      throw new NotFoundException('Inventoryitem not found');
    }

    return createResponse('Inventoryitems fetched successfully', item);
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated inventoryitem "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Inventoryitem,
  })
  update(
    @Param('id') id: string,
    @Body() updateInventoryitemDto: UpdateInventoryitemDto,
  ) {
    return this.updateById(id, updateInventoryitemDto);
  }

  private async updateById(
    id: string,
    updateInventoryitemDto: UpdateInventoryitemDto,
  ) {
    const previous = await this.inventoryitemsService.findById(id);
    if (!previous) {
      throw new NotFoundException('Inventoryitem not found');
    }

    const updated = await this.inventoryitemsService.update(
      id,
      updateInventoryitemDto,
    );
    if (!updated) {
      throw new BadRequestException('Unable to update inventoryitem');
    }

    const changedFields = Object.keys(updateInventoryitemDto).filter(
      (field) => {
        const newValue = (updateInventoryitemDto as Record<string, unknown>)[
          field
        ];
        const oldValue = (previous as unknown as Record<string, unknown>)[
          field
        ];
        return newValue !== undefined && newValue !== oldValue;
      },
    );

    return {
      ...createResponse('Inventoryitems updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted inventoryitem "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.inventoryitemsService.findById(id);
    if (!existing) {
      throw new NotFoundException('Inventoryitem not found');
    }

    await this.inventoryitemsService.remove(id);

    return {
      ...createResponse('Inventoryitems deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored inventoryitem "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.inventoryitemsService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore inventoryitem');
    }

    return {
      ...createResponse('Inventoryitems restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Inventoryitems',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted inventoryitem "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'inventoryitems']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.inventoryitemsService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Inventoryitem not found');
    }

    return {
      ...createResponse(
        'Inventoryitems permanently deleted successfully',
        null,
      ),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
