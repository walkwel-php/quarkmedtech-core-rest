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
import { MachineinstancesService } from './machineinstances.service';
import { CreateMachineinstanceDto } from './dto/create-machineinstance.dto';
import { UpdateMachineinstanceDto } from './dto/update-machineinstance.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Machineinstance } from './domain/machineinstance';
import { AuthGuard } from '@nestjs/passport';
import {
  FindAllMachineinstancesDto,
  MachineinstancesSortField,
} from './dto/find-all-machineinstances.dto';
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
@ApiTags('Machineinstances')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'machineinstances',
  version: '1',
})
export class MachineinstancesController {
  constructor(
    private readonly machineinstancesService: MachineinstancesService,
  ) {}

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate: 'Created machineinstance "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: Machineinstance,
  })
  async create(
    @CurrentUser() user: User,
    @Body() createMachineinstanceDto: CreateMachineinstanceDto,
  ) {
    const created = await this.machineinstancesService.create(
      createMachineinstanceDto,
      user,
    );

    return createResponse('Machineinstances created successfully', created);
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: 'Machineinstances',
    descriptionTemplate: 'Viewed machineinstance list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(Machineinstance),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAllMachineinstancesDto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<MachineinstancesSortField>(query, API_PAGE_LIMIT);

    const { items, meta } =
      await this.machineinstancesService.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      'Machineinstances fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed machineinstance "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Machineinstance,
  })
  async findById(@Param('id') id: string) {
    const item = await this.machineinstancesService.findById(id);

    if (!item) {
      throw new NotFoundException('Machineinstance not found');
    }

    return createResponse('Machineinstances fetched successfully', item);
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated machineinstance "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Machineinstance,
  })
  update(
    @Param('id') id: string,
    @Body() updateMachineinstanceDto: UpdateMachineinstanceDto,
  ) {
    return this.updateById(id, updateMachineinstanceDto);
  }

  private async updateById(
    id: string,
    updateMachineinstanceDto: UpdateMachineinstanceDto,
  ) {
    const previous = await this.machineinstancesService.findById(id);
    if (!previous) {
      throw new NotFoundException('Machineinstance not found');
    }

    const updated = await this.machineinstancesService.update(
      id,
      updateMachineinstanceDto,
    );
    if (!updated) {
      throw new BadRequestException('Unable to update machineinstance');
    }

    const changedFields = Object.keys(updateMachineinstanceDto).filter(
      (field) => {
        const newValue = (updateMachineinstanceDto as Record<string, unknown>)[
          field
        ];
        const oldValue = (previous as unknown as Record<string, unknown>)[
          field
        ];
        return newValue !== undefined && newValue !== oldValue;
      },
    );

    return {
      ...createResponse('Machineinstances updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted machineinstance "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.machineinstancesService.findById(id);
    if (!existing) {
      throw new NotFoundException('Machineinstance not found');
    }

    await this.machineinstancesService.remove(id);

    return {
      ...createResponse('Machineinstances deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored machineinstance "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.machineinstancesService.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore machineinstance');
    }

    return {
      ...createResponse('Machineinstances restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: 'Machineinstances',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted machineinstance "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', 'machineinstances']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.machineinstancesService.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('Machineinstance not found');
    }

    return {
      ...createResponse(
        'Machineinstances permanently deleted successfully',
        null,
      ),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
