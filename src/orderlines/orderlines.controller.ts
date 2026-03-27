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
import { OrderlinesService } from './orderlines.service';
import { CreateOrderlineDto } from './dto/create-orderline.dto';
import { UpdateOrderlineDto } from './dto/update-orderline.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Orderline } from './domain/orderline';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllOrderlinesDto,
  OrderlinesSortField,
} from './dto/find-all-orderlines.dto';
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
@ApiTags('Orderlines')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'orderlines',
  version: '1',
})
export class OrderlinesController {
  constructor(private readonly orderlinesService: OrderlinesService) {}

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate: 'Created orderline "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Orderline,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createOrderlineDto: CreateOrderlineDto,
  ) {
    const created = await this.orderlinesService.create(
      createOrderlineDto,
      user,
    );

    return createResponse('Orderlines created successfully', created);
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: 'Orderlines',
    descriptionTemplate: 'Viewed orderline list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Orderline),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllOrderlinesDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<OrderlinesSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.orderlinesService.findManyWithPagination(
      {
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      },
    );

    return createPaginatedResponse(
      'Orderlines fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed orderline "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Orderline,
  })
  async findById(@Param('id') id: string) {
    const item = await this.orderlinesService.findById(id);

    if (!item) {
      throw new NotFoundException('Orderline not found');
    }

    return createResponse('Orderlines fetched successfully', item);
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated orderline "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Orderline,
  })
  update(
    @Param('id') id: string,
    @Body() updateOrderlineDto: UpdateOrderlineDto,
  ) {
    return this.updateById(id, updateOrderlineDto);
  }

  private async updateById(id: string, updateOrderlineDto: UpdateOrderlineDto) {
    const previous = await this.orderlinesService.findById(id);
    if (!previous) {
      throw new NotFoundException('Orderline not found');
    }

    const updated = await this.orderlinesService.update(id, updateOrderlineDto);
    if (!updated) {
      throw new BadRequestException('Unable to update orderline');
    }

    const changedFields = Object.keys(updateOrderlineDto).filter((field) => {
      const newValue = (updateOrderlineDto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('Orderlines updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted orderline "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.orderlinesService.findById(id);
    if (!existing) {
      throw new NotFoundException('Orderline not found');
    }

    await this.orderlinesService.remove(id);

    return {
      ...createResponse('Orderlines deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored orderline "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.orderlinesService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore orderline');
    }

    return {
      ...createResponse('Orderlines restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Orderlines',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted orderline "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'orderlines']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.orderlinesService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Orderline not found');
    }

    return {
      ...createResponse('Orderlines permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
