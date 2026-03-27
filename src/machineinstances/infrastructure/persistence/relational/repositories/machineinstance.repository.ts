import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { MachineinstanceEntity } from '../entities/machineinstance.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Machineinstance } from '../../../../domain/machineinstance';
import { MachineinstanceRepository } from '../../machineinstance.repository';
import { MachineinstanceMapper } from '../mappers/machineinstance.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IMachineinstancesFilters,
  MachineinstancesSortField,
} from '../../../../dto/find-all-machineinstances.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class MachineinstanceRelationalRepository
  implements MachineinstanceRepository
{
  constructor(
    @InjectRepository(MachineinstanceEntity)
    private readonly machineinstanceRepository: Repository<MachineinstanceEntity>,
  ) {}

  async create(data: Partial<Machineinstance>): Promise<Machineinstance> {
    const persistenceModel = MachineinstanceMapper.toPersistence(data);
    const newEntity = await this.machineinstanceRepository.save(
      this.machineinstanceRepository.create(persistenceModel),
    );
    return MachineinstanceMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IMachineinstancesFilters> | null;
    sortOptions?: ISortOptions<MachineinstancesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Machineinstance[]; meta: PaginationMetaDto }> {
    const queryBuilder =
      this.machineinstanceRepository.createQueryBuilder('machineinstance');

    this.applyFilters(queryBuilder, filterOptions);
    this.applySorting(queryBuilder, sortOptions);

    queryBuilder
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit);

    const [entities, totalItems] = await queryBuilder.getManyAndCount();

    const meta: PaginationMetaDto = {
      totalItems,
      totalPages: Math.ceil(totalItems / paginationOptions.limit) || 1,
      currentPage: paginationOptions.page,
      limit: paginationOptions.limit,
    };

    return {
      items: entities.map((entity) => MachineinstanceMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(
    id: Machineinstance['id'],
  ): Promise<NullableType<Machineinstance>> {
    const entity = await this.machineinstanceRepository.findOne({
      where: { id },
    });

    return entity ? MachineinstanceMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Machineinstance['id'][]): Promise<Machineinstance[]> {
    const entities = await this.machineinstanceRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => MachineinstanceMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.machineinstanceRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Machineinstance['id'],
    payload: Partial<Machineinstance>,
  ): Promise<Machineinstance | null> {
    const entity = await this.machineinstanceRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.machineinstanceRepository.save(
      this.machineinstanceRepository.create(
        MachineinstanceMapper.toPersistence({
          ...MachineinstanceMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return MachineinstanceMapper.toDomain(updatedEntity);
  }

  async remove(id: Machineinstance['id']): Promise<void> {
    await this.machineinstanceRepository.softDelete(id);
  }

  async restore(id: Machineinstance['id']): Promise<boolean> {
    const result = await this.machineinstanceRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Machineinstance['id']): Promise<boolean> {
    const result = await this.machineinstanceRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<MachineinstanceEntity>,
    filterOptions?: IFilterOptions<IMachineinstancesFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          machineinstance.id::text ILIKE :search
          OR machineinstance.title ILIKE :search
          OR machineinstance.slug ILIKE :search
          OR COALESCE(machineinstance.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`machineinstance.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`machineinstance.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.serialNumber) {
      queryBuilder.andWhere(
        `machineinstance.serialNumber ILIKE :serialNumber`,
        { serialNumber: `%${filterOptions.serialNumber}%` },
      );
    }

    if (filterOptions.installedAt !== undefined) {
      queryBuilder.andWhere(`machineinstance.installedAt = :installedAt`, {
        installedAt: filterOptions.installedAt,
      });
    }

    if (filterOptions.status !== undefined) {
      queryBuilder.andWhere(`machineinstance.status = :status`, {
        status: filterOptions.status,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<MachineinstanceEntity>,
    sortOptions?: ISortOptions<MachineinstancesSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `machineinstance.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('machineinstance.createdAt', 'DESC');
  }
}
