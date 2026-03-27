import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { PartmasterEntity } from '../entities/partmaster.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Partmaster } from '../../../../domain/partmaster';
import { PartmasterRepository } from '../../partmaster.repository';
import { PartmasterMapper } from '../mappers/partmaster.mapper';
import {
  IFilterOptions,
  IPaginationOptions,
  ISortOptions,
} from '../../../../../utils/types/pagination-options';
import {
  IPartmastersFilters,
  PartmastersSortField,
} from '../../../../dto/find-all-partmasters.dto';
import { PaginationMetaDto } from '../../../../../utils/dto/pagination-response.dto';

@Injectable()
export class PartmasterRelationalRepository implements PartmasterRepository {
  constructor(
    @InjectRepository(PartmasterEntity)
    private readonly partmasterRepository: Repository<PartmasterEntity>,
  ) {}

  async create(data: Partial<Partmaster>): Promise<Partmaster> {
    const persistenceModel = PartmasterMapper.toPersistence(data);
    const newEntity = await this.partmasterRepository.save(
      this.partmasterRepository.create(persistenceModel),
    );
    return PartmasterMapper.toDomain(newEntity);
  }

  async findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPartmastersFilters> | null;
    sortOptions?: ISortOptions<PartmastersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Partmaster[]; meta: PaginationMetaDto }> {
    const queryBuilder =
      this.partmasterRepository.createQueryBuilder('partmaster');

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
      items: entities.map((entity) => PartmasterMapper.toDomain(entity)),
      meta,
    };
  }

  async findById(id: Partmaster['id']): Promise<NullableType<Partmaster>> {
    const entity = await this.partmasterRepository.findOne({
      where: { id },
    });

    return entity ? PartmasterMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Partmaster['id'][]): Promise<Partmaster[]> {
    const entities = await this.partmasterRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => PartmasterMapper.toDomain(entity));
  }

  async isSlugTaken(slug: string): Promise<boolean> {
    const count = await this.partmasterRepository.count({
      where: { slug },
      withDeleted: true,
    });

    return count > 0;
  }

  async update(
    id: Partmaster['id'],
    payload: Partial<Partmaster>,
  ): Promise<Partmaster | null> {
    const entity = await this.partmasterRepository.findOne({
      where: { id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.partmasterRepository.save(
      this.partmasterRepository.create(
        PartmasterMapper.toPersistence({
          ...PartmasterMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return PartmasterMapper.toDomain(updatedEntity);
  }

  async remove(id: Partmaster['id']): Promise<void> {
    await this.partmasterRepository.softDelete(id);
  }

  async restore(id: Partmaster['id']): Promise<boolean> {
    const result = await this.partmasterRepository.restore(id);
    return (result.affected ?? 0) > 0;
  }

  async hardDelete(id: Partmaster['id']): Promise<boolean> {
    const result = await this.partmasterRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<PartmasterEntity>,
    filterOptions?: IFilterOptions<IPartmastersFilters> | null,
  ): void {
    if (!filterOptions) {
      return;
    }

    if (filterOptions.search) {
      queryBuilder.andWhere(
        `(
          partmaster.id::text ILIKE :search
          OR partmaster.title ILIKE :search
          OR partmaster.slug ILIKE :search
          OR COALESCE(partmaster.description, '') ILIKE :search
        )`,
        {
          search: `%${filterOptions.search}%`,
        },
      );
    }

    if (filterOptions.title) {
      queryBuilder.andWhere(`partmaster.title ILIKE :title`, {
        title: `%${filterOptions.title}%`,
      });
    }

    if (filterOptions.slug) {
      queryBuilder.andWhere(`partmaster.slug ILIKE :slug`, {
        slug: `%${filterOptions.slug}%`,
      });
    }
    if (filterOptions.partNumber) {
      queryBuilder.andWhere(`partmaster.partNumber ILIKE :partNumber`, {
        partNumber: `%${filterOptions.partNumber}%`,
      });
    }

    if (filterOptions.name) {
      queryBuilder.andWhere(`partmaster.name ILIKE :name`, {
        name: `%${filterOptions.name}%`,
      });
    }

    if (filterOptions.description) {
      queryBuilder.andWhere(`partmaster.description ILIKE :description`, {
        description: `%${filterOptions.description}%`,
      });
    }

    if (filterOptions.type !== undefined) {
      queryBuilder.andWhere(`partmaster.type = :type`, {
        type: filterOptions.type,
      });
    }

    if (filterOptions.lifecycleStatus !== undefined) {
      queryBuilder.andWhere(`partmaster.lifecycleStatus = :lifecycleStatus`, {
        lifecycleStatus: filterOptions.lifecycleStatus,
      });
    }

    if (filterOptions.revision !== undefined) {
      queryBuilder.andWhere(`partmaster.revision = :revision`, {
        revision: filterOptions.revision,
      });
    }

    if (filterOptions.unitOfMeasure) {
      queryBuilder.andWhere(`partmaster.unitOfMeasure ILIKE :unitOfMeasure`, {
        unitOfMeasure: `%${filterOptions.unitOfMeasure}%`,
      });
    }

    // <filtering-property />
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<PartmasterEntity>,
    sortOptions?: ISortOptions<PartmastersSortField>,
  ): void {
    if (sortOptions?.orderBy) {
      queryBuilder.orderBy(
        `partmaster.${sortOptions.orderBy}`,
        sortOptions.order ?? 'DESC',
      );
      return;
    }

    queryBuilder.orderBy('partmaster.createdAt', 'DESC');
  }
}
