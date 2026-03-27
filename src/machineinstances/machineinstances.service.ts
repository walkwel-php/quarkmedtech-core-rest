import {
  // common
  Injectable,
  forwardRef,
  NotFoundException,
  HttpStatus,
  UnprocessableEntityException,
  Inject,
} from '@nestjs/common';
import { ClientsService } from '../clients/clients.service';
import { Client } from '../clients/domain/client';
import { PartmastersService } from '../partmasters/partmasters.service';
import { Partmaster } from '../partmasters/domain/partmaster';
import { CreateMachineinstanceDto } from './dto/create-machineinstance.dto';
import { UpdateMachineinstanceDto } from './dto/update-machineinstance.dto';
import { MachineinstanceRepository } from './infrastructure/persistence/machineinstance.repository';
import { PaginationMetaDto } from '../utils/dto/pagination-response.dto';
import { IFilterOptions, IPaginationOptions, ISortOptions } from 'src/utils';
import { Machineinstance } from './domain/machineinstance';
import { User } from '../users/domain/user';
import {
  IMachineinstancesFilters,
  MachineinstancesSortField,
} from './dto/find-all-machineinstances.dto';
import { generateBaseSlug, generateUniqueSlug } from '../utils/slug.util';

@Injectable()
export class MachineinstancesService {
  constructor(
    @Inject(forwardRef(() => ClientsService))
    private readonly clientService: ClientsService,

    @Inject(forwardRef(() => PartmastersService))
    private readonly partmasterService: PartmastersService,

    // Dependencies here
    private readonly machineinstanceRepository: MachineinstanceRepository,
  ) {}

  async create(
    createMachineinstanceDto: CreateMachineinstanceDto,
    user: User,
  ): Promise<Machineinstance> {
    void user;

    const requestedSlug = createMachineinstanceDto.slug?.trim();
    const slugSource = requestedSlug || createMachineinstanceDto.title;
    const baseSlug = generateBaseSlug(slugSource);
    const uniqueSlug = await generateUniqueSlug(baseSlug, async (candidate) =>
      this.machineinstanceRepository.isSlugTaken(candidate),
    );

    // Do not remove comment below.
    // <creating-property />
    const clientObject = await this.clientService.findById(
      createMachineinstanceDto.client.id,
    );
    if (!clientObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          client: 'notExists',
        },
      });
    }
    const client = clientObject;

    const partMasterObject = await this.partmasterService.findById(
      createMachineinstanceDto.partMaster.id,
    );
    if (!partMasterObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          partMaster: 'notExists',
        },
      });
    }
    const partMaster = partMasterObject;

    return this.machineinstanceRepository.create({
      ...(createMachineinstanceDto as Partial<Machineinstance>),
      slug: uniqueSlug,
      // Example default owner mapping:
      // createdBy: { id: user.id },
      // Do not remove comment below.
      // <creating-property-payload />
      client,

      partMaster,

      status: createMachineinstanceDto.status,

      installedAt: createMachineinstanceDto.installedAt,

      serialNumber: createMachineinstanceDto.serialNumber,
    });
  }

  findManyWithPagination({
    filterOptions,
    sortOptions,
    paginationOptions,
    currentUserId,
  }: {
    filterOptions?: IFilterOptions<IMachineinstancesFilters> | null;
    sortOptions?: ISortOptions<MachineinstancesSortField>;
    paginationOptions: IPaginationOptions;
    currentUserId?: string;
  }): Promise<{ items: Machineinstance[]; meta: PaginationMetaDto }> {
    return this.machineinstanceRepository.findManyWithPagination({
      filterOptions,
      sortOptions,
      paginationOptions,
      currentUserId,
    });
  }

  findById(id: Machineinstance['id']) {
    return this.machineinstanceRepository.findById(id);
  }

  findByIds(ids: Machineinstance['id'][]) {
    return this.machineinstanceRepository.findByIds(ids);
  }

  async update(
    id: Machineinstance['id'],
    updateMachineinstanceDto: UpdateMachineinstanceDto,
  ): Promise<Machineinstance> {
    const current = await this.machineinstanceRepository.findById(id);
    if (!current) {
      throw new NotFoundException('Machineinstance not found');
    }

    let client: Client | undefined = undefined;
    if (updateMachineinstanceDto.client) {
      const clientObject = await this.clientService.findById(
        updateMachineinstanceDto.client.id,
      );
      if (!clientObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            client: 'notExists',
          },
        });
      }
      client = clientObject;
    }

    let partMaster: Partmaster | undefined = undefined;
    if (updateMachineinstanceDto.partMaster) {
      const partMasterObject = await this.partmasterService.findById(
        updateMachineinstanceDto.partMaster.id,
      );
      if (!partMasterObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            partMaster: 'notExists',
          },
        });
      }
      partMaster = partMasterObject;
    }

    const updated = await this.machineinstanceRepository.update(id, {
      ...current,
      // Do not remove comment below.
      // <updating-property-payload />
      client,

      partMaster,

      status: updateMachineinstanceDto.status,

      installedAt: updateMachineinstanceDto.installedAt,

      serialNumber: updateMachineinstanceDto.serialNumber,

      ...updateMachineinstanceDto,
    });

    if (!updated) {
      throw new NotFoundException('Machineinstance not found');
    }

    return updated;
  }

  async remove(id: Machineinstance['id']): Promise<void> {
    const existing = await this.machineinstanceRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Machineinstance not found');
    }

    await this.machineinstanceRepository.remove(id);
  }

  async restore(id: Machineinstance['id']): Promise<boolean> {
    return this.machineinstanceRepository.restore(id);
  }

  async hardDelete(id: Machineinstance['id']): Promise<boolean> {
    return this.machineinstanceRepository.hardDelete(id);
  }
}
