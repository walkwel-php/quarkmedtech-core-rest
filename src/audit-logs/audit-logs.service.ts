import {
  // common
  Injectable,
} from '@nestjs/common';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { UpdateAuditLogDto } from './dto/update-audit-log.dto';
import { AuditLogRepository } from './infrastructure/persistence/audit-log.repository';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../utils/types/pagination-options';
import { AuditLog } from './domain/audit-log';
import { AuditMetadata } from './audit-log.decorator';
import {
  IAuditLogFilters,
  AuditLogSortField,
} from './dto/audit-log-filter-options.dto';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';

@Injectable()
export class AuditLogsService {
  constructor(
    // Dependencies here
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  create(_createAuditLogDto: CreateAuditLogDto) {
    // Do not remove comment below.
    // <creating-property />

    // For now, this method is not implemented as we use createAuditLog directly
    // You can implement this if needed for direct DTO-based creation
    throw new Error('Method not implemented. Use createAuditLog instead.');
  }

  async createAuditLog(auditData: Record<string, any>) {
    try {
      const {
        userId,
        method,
        auditMetadata,
        description,
        ipAddress,
        isError = false,
        errorMessage,
        responseData,
        oldValues,
        newValues,
        changedFields,
      } = auditData;

      // If no audit metadata is provided, skip logging
      if (!auditMetadata) {
        console.log('No audit metadata provided, skipping audit log');
        return;
      }

      const { module, entityName, impact } = auditMetadata as AuditMetadata;

      // Generate action based on HTTP method
      const action = this.generateActionFromMethod(method, isError);

      // Generate entity audit ID (like DEP-2471)
      const entityAuditId = this.generateEntityAuditId(module);

      // Generate main audit ID (like AUD-2026-471)
      const mainAuditId = this.generateMainAuditId();

      // Provide defaults for required fields
      const finalAction = action || 'Unknown Action';
      const finalModule = module || 'Unknown Module';
      const finalEntityName = entityName || 'Unknown Entity';
      const finalMainAuditId = mainAuditId || this.generateMainAuditId();
      const finalIpAddress = ipAddress || '127.0.0.1';
      const finalDescription =
        description || `${method || 'Unknown'} operation on ${finalEntityName}`;
      const finalEntityId = entityAuditId; // Use generated entity audit ID
      const finalSessionId = this.generateSessionId();
      const finalImpact = impact;

      // Validate that we have all required fields after applying defaults
      if (
        !finalAction ||
        !finalModule ||
        !finalEntityName ||
        !finalMainAuditId ||
        !finalIpAddress ||
        !finalDescription ||
        !finalImpact
      ) {
        console.error(
          'Missing required audit log fields after applying defaults:',
          {
            action: !!finalAction,
            module: !!finalModule,
            entityName: !!finalEntityName,
            auditId: !!finalMainAuditId,
            ipAddress: !!finalIpAddress,
            description: !!finalDescription,
            impact: !!finalImpact,
          },
        );
        throw new Error(
          'Missing required fields for audit log even after applying defaults',
        );
      }

      // Create the audit log entry
      const auditLogData = {
        user_id: userId && userId !== 'Anonymous' ? userId : null,
        action: finalAction,
        module: finalModule,
        module_id: null, // Will be populated by repository
        entity: finalEntityName,
        entity_id: finalEntityId,
        description: finalDescription,
        audit_id: finalMainAuditId,
        ip_address: finalIpAddress,
        session_id: finalSessionId,
        impact: finalImpact,
        meta: {
          method,
          isError,
          errorMessage: isError ? errorMessage : null,
          responseData: responseData ? JSON.stringify(responseData) : null,
          ...(changedFields &&
            changedFields.length > 0 && {
              changedFields,
              oldValues,
              newValues,
              changeCount: changedFields.length,
            }),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Save to database
      const result = await this.auditLogRepository.create(auditLogData);

      return result;
    } catch (error: unknown) {
      throw error;
    }
  }

  private generateActionFromMethod(method: string, isError: boolean): string {
    if (isError) {
      return `Failed ${this.getActionVerb(method)}`;
    }

    return this.getActionVerb(method);
  }

  private getActionVerb(method: string): string {
    const methodActions = {
      GET: 'View',
      POST: 'Create',
      PUT: 'Update',
      PATCH: 'Update',
      DELETE: 'Delete',
    };

    return methodActions[method.toUpperCase()] || 'Access';
  }

  private generateAuditId(module: string): string {
    const timestamp = Date.now();
    const modulePrefix = module.substring(0, 3).toUpperCase();
    const lastFourDigits = timestamp.toString().slice(-4);

    return `${modulePrefix}-${lastFourDigits}`;
  }

  private generateEntityAuditId(module: string): string {
    const timestamp = Date.now();
    const modulePrefix = module.substring(0, 4).toUpperCase();
    const lastFiveDigits = timestamp.toString().slice(-5);

    return `${modulePrefix}-${lastFiveDigits}`;
  }

  private generateMainAuditId(): string {
    const timestamp = Date.now();
    const currentYear = new Date().getFullYear();
    const lastThreeDigits = timestamp.toString().slice(-3);

    return `AUD-${currentYear}-${lastThreeDigits}`;
  }

  private generateSessionId(): string {
    const now = new Date();
    const timestamp = Date.now();

    // Format: YYYYMMDD
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateString = `${year}${month}${day}`;

    // Last 4 digits of timestamp
    const lastFourDigits = timestamp.toString().slice(-4);

    return `SES-${dateString}-${lastFourDigits}`;
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.auditLogRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
      },
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IAuditLogFilters> | null;
    sortOptions?: ISortOptions<AuditLogSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: AuditLog[]; meta: PaginationMetaDto }> {
    return this.auditLogRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
    });
  }

  findById(id: AuditLog['id']) {
    return this.auditLogRepository.findById(id);
  }

  findByIds(ids: AuditLog['id'][]) {
    return this.auditLogRepository.findByIds(ids);
  }

  async update(
    id: AuditLog['id'],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    updateAuditLogDto: UpdateAuditLogDto,
  ) {
    // Do not remove comment below.
    // <updating-property />

    return this.auditLogRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
    });
  }

  remove(id: AuditLog['id']) {
    return this.auditLogRepository.remove(id);
  }

  async getStats() {
    try {
      const stats = await this.auditLogRepository.getStats();
      return {
        success: true,
        message: 'Stats processed successfully',
        data: stats,
      };
    } catch {
      return {
        success: false,
        message: 'Something went wrong, please try again later',
      };
    }
  }
}
