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
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Order } from './domain/order';
import { AuthGuard } from '@nestjs/passport';
import { FindAllOrdersDto, OrdersSortField } from './dto/find-all-orders.dto';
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
@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'orders',
  version: '1',
})
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate: 'Created order "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Order,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    const created = await this.ordersService.create(createOrderDto, user);

    return createResponse('Orders created successfully', created);
  }

  @AuditLog({
    module: 'Orders',
    entityName: 'Orders',
    descriptionTemplate: 'Viewed order list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Order),
  })
  async findAll(@CurrentUser() user: User, @Query() query: FindAllOrdersDto) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<OrdersSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.ordersService.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId: user?.id,
    });

    return createPaginatedResponse('Orders fetched successfully', items, meta);
  }

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed order "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Order,
  })
  async findById(@Param('id') id: string) {
    const item = await this.ordersService.findById(id);

    if (!item) {
      throw new NotFoundException('Order not found');
    }

    return createResponse('Orders fetched successfully', item);
  }

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated order "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Order,
  })
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.updateById(id, updateOrderDto);
  }

  private async updateById(id: string, updateOrderDto: UpdateOrderDto) {
    const previous = await this.ordersService.findById(id);
    if (!previous) {
      throw new NotFoundException('Order not found');
    }

    const updated = await this.ordersService.update(id, updateOrderDto);
    if (!updated) {
      throw new BadRequestException('Unable to update order');
    }

    const changedFields = Object.keys(updateOrderDto).filter((field) => {
      const newValue = (updateOrderDto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('Orders updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted order "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.ordersService.findById(id);
    if (!existing) {
      throw new NotFoundException('Order not found');
    }

    await this.ordersService.remove(id);

    return {
      ...createResponse('Orders deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored order "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.ordersService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore order');
    }

    return {
      ...createResponse('Orders restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Orders',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted order "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'orders']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.ordersService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Order not found');
    }

    return {
      ...createResponse('Orders permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
