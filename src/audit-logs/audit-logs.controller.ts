import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuditLogsService } from './audit-logs.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { UpdateAuditLogDto } from './dto/update-audit-log.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { AuditLog } from './domain/audit-log';
import { AuthGuard } from '@nestjs/passport';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from '../utils';
import {
  AuditLogQueryDto,
  AuditLogSortField,
} from './dto/audit-log-filter-options.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { createPaginatedResponse } from '../utils/base-response';
import { AuditLogStatsResponseDto } from './dto/audit-log-stats.dto';

@ApiTags('Auditlogs')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'audit-logs',
  version: '1',
})
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Post()
  @ApiCreatedResponse({
    type: AuditLog,
  })
  create(@Body() createAuditLogDto: CreateAuditLogDto) {
    return this.auditLogsService.create(createAuditLogDto);
  }

  @Get()
  @ApiOkResponse({ type: PaginatedResponse(AuditLog) })
  async findAll(@CurrentUser() user: User, @Query() query: AuditLogQueryDto) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions<AuditLogSortField>(query, API_PAGE_LIMIT);

    const { items, meta } = await this.auditLogsService.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });

    return createPaginatedResponse(
      'Audit logs fetched successfully',
      items,
      meta,
    );
  }

  @Get('stat')
  @ApiOkResponse({ type: AuditLogStatsResponseDto })
  async getStats() {
    return this.auditLogsService.getStats();
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: AuditLog,
  })
  findById(@Param('id') id: string) {
    return this.auditLogsService.findById(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: AuditLog,
  })
  update(
    @Param('id') id: string,
    @Body() updateAuditLogDto: UpdateAuditLogDto,
  ) {
    return this.auditLogsService.update(id, updateAuditLogDto);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string) {
    return this.auditLogsService.remove(id);
  }
}
