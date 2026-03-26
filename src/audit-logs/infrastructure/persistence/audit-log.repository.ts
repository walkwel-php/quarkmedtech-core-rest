import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../utils/types/pagination-options';
import { AuditLog } from '../../domain/audit-log';
import {
  IAuditLogFilters,
  AuditLogSortField,
} from '../../dto/audit-log-filter-options.dto';
import { PaginationMetaDto } from '../../../utils/dto/pagination-response.dto';

export abstract class AuditLogRepository {
  abstract create(
    data: Omit<AuditLog, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<AuditLog>;

  abstract findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
  }: {
    filterOptions?: IFilterOptions<IAuditLogFilters> | null;
    sortOptions?: ISortOptions<AuditLogSortField>;
    paginationOptions: IPaginationOptions;
  }): Promise<{ items: AuditLog[]; meta: PaginationMetaDto }>;

  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<AuditLog[]>;

  abstract findById(id: AuditLog['id']): Promise<NullableType<AuditLog>>;

  abstract findByIds(ids: AuditLog['id'][]): Promise<AuditLog[]>;

  abstract update(
    id: AuditLog['id'],
    payload: DeepPartial<AuditLog>,
  ): Promise<AuditLog | null>;

  abstract remove(id: AuditLog['id']): Promise<void>;

  abstract getStats(): Promise<{
    totalTodayActivities: number;
    totalCriticalChanges: number;
    totalLastHourActiveUsers: number;
    totalFailedAuthAttempts: number;
  }>;
}
