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
import { PartmastersService } from './partmasters.service';
import { CreatePartmasterDto } from './dto/create-partmaster.dto';
import { UpdatePartmasterDto } from './dto/update-partmaster.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Partmaster } from './domain/partmaster';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllPartmastersDto,
  PartmastersSortField,
} from './dto/find-all-partmasters.dto';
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
@ApiTags('Partmasters')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'partmasters',
  version: '1',
})
export class PartmastersController {
  constructor(private readonly partmastersService: PartmastersService) {}

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate: 'Created partmaster "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Partmaster,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createPartmasterDto: CreatePartmasterDto,
  ) {
    const created = await this.partmastersService.create(
      createPartmasterDto,
      user,
    );

    return createResponse('Partmasters created successfully', created);
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: 'Partmasters',
    descriptionTemplate: 'Viewed partmaster list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Partmaster),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllPartmastersDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<PartmastersSortField>(query, API_PAGE_LIMIT);

    const { items, meta } =
      await this.partmastersService.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      'Partmasters fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed partmaster "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Partmaster,
  })
  async findById(@Param('id') id: string) {
    const item = await this.partmastersService.findById(id);

    if (!item) {
      throw new NotFoundException('Partmaster not found');
    }

    return createResponse('Partmasters fetched successfully', item);
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated partmaster "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Partmaster,
  })
  update(
    @Param('id') id: string,
    @Body() updatePartmasterDto: UpdatePartmasterDto,
  ) {
    return this.updateById(id, updatePartmasterDto);
  }

  private async updateById(
    id: string,
    updatePartmasterDto: UpdatePartmasterDto,
  ) {
    const previous = await this.partmastersService.findById(id);
    if (!previous) {
      throw new NotFoundException('Partmaster not found');
    }

    const updated = await this.partmastersService.update(
      id,
      updatePartmasterDto,
    );
    if (!updated) {
      throw new BadRequestException('Unable to update partmaster');
    }

    const changedFields = Object.keys(updatePartmasterDto).filter((field) => {
      const newValue = (updatePartmasterDto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('Partmasters updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted partmaster "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.partmastersService.findById(id);
    if (!existing) {
      throw new NotFoundException('Partmaster not found');
    }

    await this.partmastersService.remove(id);

    return {
      ...createResponse('Partmasters deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored partmaster "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.partmastersService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore partmaster');
    }

    return {
      ...createResponse('Partmasters restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Partmasters',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted partmaster "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'partmasters']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.partmastersService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Partmaster not found');
    }

    return {
      ...createResponse('Partmasters permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
