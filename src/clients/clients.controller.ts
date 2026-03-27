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
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Client } from './domain/client';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllClientsDto,
  ClientsSortField,
} from './dto/find-all-clients.dto';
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
@ApiTags('Clients')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'clients',
  version: '1',
})
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate: 'Created client "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Client,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createClientDto: CreateClientDto,
  ) {
    const created = await this.clientsService.create(createClientDto, user);

    return createResponse('Clients created successfully', created);
  }

  @AuditLog({
    module: 'Clients',
    entityName: 'Clients',
    descriptionTemplate: 'Viewed client list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Client),
  })
  async findAll(@CurrentUser() user: User, @Query() query: FindAllClientsDto) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<ClientsSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.clientsService.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId: user?.id,
    });

    return createPaginatedResponse('Clients fetched successfully', items, meta);
  }

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed client "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Client,
  })
  async findById(@Param('id') id: string) {
    const item = await this.clientsService.findById(id);

    if (!item) {
      throw new NotFoundException('Client not found');
    }

    return createResponse('Clients fetched successfully', item);
  }

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated client "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Client,
  })
  update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
    return this.updateById(id, updateClientDto);
  }

  private async updateById(id: string, updateClientDto: UpdateClientDto) {
    const previous = await this.clientsService.findById(id);
    if (!previous) {
      throw new NotFoundException('Client not found');
    }

    const updated = await this.clientsService.update(id, updateClientDto);
    if (!updated) {
      throw new BadRequestException('Unable to update client');
    }

    const changedFields = Object.keys(updateClientDto).filter((field) => {
      const newValue = (updateClientDto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('Clients updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted client "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.clientsService.findById(id);
    if (!existing) {
      throw new NotFoundException('Client not found');
    }

    await this.clientsService.remove(id);

    return {
      ...createResponse('Clients deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored client "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.clientsService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore client');
    }

    return {
      ...createResponse('Clients restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Clients',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted client "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'clients']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.clientsService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Client not found');
    }

    return {
      ...createResponse('Clients permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
