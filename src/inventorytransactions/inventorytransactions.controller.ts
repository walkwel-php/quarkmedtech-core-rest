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
import { InventorytransactionsService } from './inventorytransactions.service';
import { CreateInventorytransactionDto } from './dto/create-inventorytransaction.dto';
import { UpdateInventorytransactionDto } from './dto/update-inventorytransaction.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Inventorytransaction } from './domain/inventorytransaction';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllInventorytransactionsDto,
  InventorytransactionsSortField,
} from './dto/find-all-inventorytransactions.dto';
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
@ApiTags('Inventorytransactions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'inventorytransactions',
  version: '1',
})
export class InventorytransactionsController {
  constructor(
    private readonly inventorytransactionsService: InventorytransactionsService,
  ) {}

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate: 'Created inventorytransaction "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Inventorytransaction,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createInventorytransactionDto: CreateInventorytransactionDto,
  ) {
    const created = await this.inventorytransactionsService.create(
      createInventorytransactionDto,
      user,
    );

    return createResponse(
      'Inventorytransactions created successfully',
      created,
    );
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: 'Inventorytransactions',
    descriptionTemplate: 'Viewed inventorytransaction list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Inventorytransaction),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllInventorytransactionsDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<InventorytransactionsSortField>(
        query,
        API_PAGE_LIMIT,
      );

    const { items, meta } =
      await this.inventorytransactionsService.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      'Inventorytransactions fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed inventorytransaction "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Inventorytransaction,
  })
  async findById(@Param('id') id: string) {
    const item = await this.inventorytransactionsService.findById(id);

    if (!item) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    return createResponse('Inventorytransactions fetched successfully', item);
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated inventorytransaction "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Inventorytransaction,
  })
  update(
    @Param('id') id: string,
    @Body() updateInventorytransactionDto: UpdateInventorytransactionDto,
  ) {
    return this.updateById(id, updateInventorytransactionDto);
  }

  private async updateById(
    id: string,
    updateInventorytransactionDto: UpdateInventorytransactionDto,
  ) {
    const previous = await this.inventorytransactionsService.findById(id);
    if (!previous) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    const updated = await this.inventorytransactionsService.update(
      id,
      updateInventorytransactionDto,
    );
    if (!updated) {
      throw new BadRequestException('Unable to update inventorytransaction');
    }

    const changedFields = Object.keys(updateInventorytransactionDto).filter(
      (field) => {
        const newValue = (
          updateInventorytransactionDto as Record<string, unknown>
        )[field];
        const oldValue = (previous as unknown as Record<string, unknown>)[
          field
        ];
        return newValue !== undefined && newValue !== oldValue;
      },
    );

    return {
      ...createResponse('Inventorytransactions updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted inventorytransaction "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.inventorytransactionsService.findById(id);
    if (!existing) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    await this.inventorytransactionsService.remove(id);

    return {
      ...createResponse('Inventorytransactions deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored inventorytransaction "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.inventorytransactionsService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore inventorytransaction');
    }

    return {
      ...createResponse('Inventorytransactions restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Inventorytransactions',
    entityName: '{entityName}',
    descriptionTemplate:
      'Permanently deleted inventorytransaction "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'inventorytransactions']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.inventorytransactionsService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Inventorytransaction not found');
    }

    return {
      ...createResponse(
        'Inventorytransactions permanently deleted successfully',
        null,
      ),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
