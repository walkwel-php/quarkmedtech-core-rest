import {
  // common
  Injectable,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreatePartmasterDto } from './dto/create-partmaster.dto';
import { UpdatePartmasterDto } from './dto/update-partmaster.dto';
import { PartmasterRepository } from './infrastructure/persistence/partmaster.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Partmaster } from './domain/partmaster';
import { User } from '../users/domain/user';
import {
  IPartmastersFilters,
  PartmastersSortField,
} from './dto/find-all-partmasters.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class PartmastersService {
  constructor(
    // Dependencies here
    private readonly partmasterRepository: PartmasterRepository,
  ) {}

  async create(
    createPartmasterDto: CreatePartmasterDto,
    user: User,
  ): Promise<Partmaster> {
    void user;

    const requestedSlug = createPartmasterDto.slug?.trim();
    const slugSource = requestedSlug || createPartmasterDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.partmasterRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    let parentPart: Partmaster | null | undefined = undefined;

    if (createPartmasterDto.parentPart) {
      const parentPartObject = await this.partmasterRepository.findById(
        createPartmasterDto.parentPart.id,
      );
      if (!parentPartObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            parentPart: 'notExists',
          },
        });
      }
      parentPart = parentPartObject;
    } else if (createPartmasterDto.parentPart === null) {
      parentPart = null;
    }

    return this.partmasterRepository.create({
      ...(createPartmasterDto as Partial<Partmaster>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      parentPart,

      unitOfMeasure: createPartmasterDto.unitOfMeasure,

      revision: createPartmasterDto.revision,

      lifecycleStatus: createPartmasterDto.lifecycleStatus,

      type: createPartmasterDto.type,

      description: createPartmasterDto.description,

      name: createPartmasterDto.name,

      partNumber: createPartmasterDto.partNumber,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IPartmastersFilters> | null;
    sortOptions?: ISortOptions<PartmastersSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Partmaster[]; meta: PaginationMetaDto }> {
    return this.partmasterRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Partmaster['id']) {
    return this.partmasterRepository.findById(id);
  }

  findByIds(ids: Partmaster['id'][]) {
    return this.partmasterRepository.findByIds(ids);
  }

  async update(
    id: Partmaster['id'],
    updatePartmasterDto: UpdatePartmasterDto,
  ): Promise<Partmaster> {
    const current = await this.partmasterRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Partmaster not found');
    }

    let parentPart: Partmaster | null | undefined = undefined;
    if (updatePartmasterDto.parentPart) {
      const parentPartObject = await this.partmasterRepository.findById(
        updatePartmasterDto.parentPart.id,
      );
      if (!parentPartObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            parentPart: 'notExists',
          },
        });
      }
      parentPart = parentPartObject;
    } else if (updatePartmasterDto.parentPart === null) {
      parentPart = null;
    }

    const updated = await this.partmasterRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      parentPart,

      unitOfMeasure: updatePartmasterDto.unitOfMeasure,

      revision: updatePartmasterDto.revision,

      lifecycleStatus: updatePartmasterDto.lifecycleStatus,

      type: updatePartmasterDto.type,

      description: updatePartmasterDto.description,

      name: updatePartmasterDto.name,

      partNumber: updatePartmasterDto.partNumber,

      ...updatePartmasterDto,
    });

    if (!updated) {
      throw new NotFoundException('Partmaster not found');
    }

    return updated;
  }

  async remove(id: Partmaster['id']): Promise<void> {
    const existing = await this.partmasterRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Partmaster not found');
    }

    await this.partmasterRepository.remove(id);
  }

  async restore(id: Partmaster['id']): Promise<boolean> {
    return this.partmasterRepository.restore(id);
  }

  async hardDelete(id: Partmaster['id']): Promise<boolean> {
    return this.partmasterRepository.hardDelete(id);
  }
}
