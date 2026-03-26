---
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.controller.ts
---
<%
  const moduleLabelValue = moduleLabel || h.inflection.transform(name, ['pluralize', 'humanize']);
  const permissionSubjectValue = permissionSubject || h.inflection.transform(name, ['pluralize', 'underscore']);
  const routePathValue = routePath || h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']);
  const resourceNameLower = h.inflection.transform(name, ['underscore', 'humanize']).toLowerCase();
%>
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
import { <%= h.inflection.transform(name, ['pluralize']) %>Service } from './<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.service';
import { Create<%= name %>Dto } from './dto/create-<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.dto';
import { Update<%= name %>Dto } from './dto/update-<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { <%= name %> } from './domain/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>';
import { AuthGuard } from '@nestjs/passport';
import { FindAll<%= h.inflection.transform(name, ['pluralize']) %>Dto } from './dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto';
import { PaginatedResponse } from '../utils/dto/pagination-response.dto';
import { API_PAGE_LIMIT, extractQueryOptions } from 'src/utils';
import { createPaginatedResponse, createResponse } from '../utils/base-response';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/domain/user';
import { CaslAbilityGuard } from 'src/auth/casl.middleware';
import { AuditLogInterceptor } from '../audit-logs/audit-log.interceptor';
import { AuditLog } from '../audit-logs/audit-log.decorator';

@UseInterceptors(AuditLogInterceptor)
@ApiTags('<%= moduleLabelValue %>')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: '<%= routePathValue %>',
  version: '1',
})
export class <%= h.inflection.transform(name, ['pluralize']) %>Controller {
  constructor(private readonly <%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service: <%= h.inflection.transform(name, ['pluralize']) %>Service) {}

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate: 'Created <%= resourceNameLower %> "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['add', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Post()
  @ApiCreatedResponse({
    type: <%= name %>,
  })
  async create(
    @CurrentUser() user: User,
    @Body() create<%= name %>Dto: Create<%= name %>Dto,
  ) {
    const created = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.create(
      create<%= name %>Dto,
      user,
    );

    return createResponse('<%= moduleLabelValue %> created successfully', created);
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '<%= moduleLabelValue %>',
    descriptionTemplate: 'Viewed <%= resourceNameLower %> list',
    impact: 'low',
  })
  @SetMetadata('abilities', [['browse', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Get()
  @ApiOkResponse({
    type: PaginatedResponse(<%= name %>),
  })
  async findAll(
    @CurrentUser() user: User,
    @Query() query: FindAll<%= h.inflection.transform(name, ['pluralize']) %>Dto,
  ) {
    const { paginationOptions, sortOptions, filterOptions } =
      extractQueryOptions(query, API_PAGE_LIMIT);

    const { items, meta } =
      await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.findManyWithPagination({
        filterOptions,
        sortOptions,
        paginationOptions,
        currentUserId: user?.id,
      });

    return createPaginatedResponse(
      '<%= moduleLabelValue %> fetched successfully',
      items,
      meta,
    );
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate: 'Viewed <%= resourceNameLower %> "{entityName}"',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    impact: 'low',
  })
  @SetMetadata('abilities', [['read', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: <%= name %>,
  })
  async findById(@Param('id') id: string) {
    const item = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.findById(id);

    if (!item) {
      throw new NotFoundException('<%= name %> not found');
    }

    return createResponse('<%= moduleLabelValue %> fetched successfully', item);
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate:
      'Updated <%= resourceNameLower %> "{entityName}" - {changeCount} field(s) changed',
    idPath: 'data.id',
    entityNamePath: 'data.name',
    trackChanges: true,
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: <%= name %>,
  })
  update(
    @Param('id') id: string,
    @Body() update<%= name %>Dto: Update<%= name %>Dto,
  ) {
    return this.updateById(id, update<%= name %>Dto);
  }

  private async updateById(id: string, update<%= name %>Dto: Update<%= name %>Dto) {
    const previous = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.findById(id);
    if (!previous) {
      throw new NotFoundException('<%= name %> not found');
    }

    const updated = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.update(id, update<%= name %>Dto);
    if (!updated) {
      throw new BadRequestException('Unable to update <%= resourceNameLower %>');
    }

    const changedFields = Object.keys(update<%= name %>Dto).filter((field) => {
      const newValue = (update<%= name %>Dto as Record<string, unknown>)[field];
      const oldValue = (previous as unknown as Record<string, unknown>)[field];
      return newValue !== undefined && newValue !== oldValue;
    });

    return {
      ...createResponse('<%= moduleLabelValue %> updated successfully', updated),
      _auditContext: {
        changedFields,
        changeCount: changedFields.length,
      },
    };
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate: 'Deleted <%= resourceNameLower %> "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async remove(@Param('id') id: string) {
    const existing = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.findById(id);
    if (!existing) {
      throw new NotFoundException('<%= name %> not found');
    }

    await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.remove(id);

    return {
      ...createResponse('<%= moduleLabelValue %> deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate: 'Restored <%= resourceNameLower %> "{entityName}"',
    idPath: 'id',
    impact: 'medium',
  })
  @SetMetadata('abilities', [['edit', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Patch(':id/restore')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async restore(@Param('id') id: string) {
    const restored = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.restore(id);
    if (!restored) {
      throw new ConflictException('Unable to restore <%= resourceNameLower %>');
    }

    return {
      ...createResponse('<%= moduleLabelValue %> restored successfully', null),
      id,
    };
  }

  @AuditLog({
    module: '<%= moduleLabelValue %>',
    entityName: '{entityName}',
    descriptionTemplate: 'Permanently deleted <%= resourceNameLower %> "{entityName}"',
    idPath: 'id',
    impact: 'high',
  })
  @SetMetadata('abilities', [['delete', '<%= permissionSubjectValue %>']])
  @UseGuards(CaslAbilityGuard)
  @Delete(':id/hard')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  async hardDelete(@Param('id') id: string) {
    const deleted = await this.<%= h.inflection.camelize(h.inflection.pluralize(name), true) %>Service.hardDelete(id);
    if (!deleted) {
      throw new NotFoundException('<%= name %> not found');
    }

    return {
      ...createResponse('<%= moduleLabelValue %> permanently deleted successfully', null),
      id,
      _auditContext: {
        impact: 'high',
      },
    };
  }
}
