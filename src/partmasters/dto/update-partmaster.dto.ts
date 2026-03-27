// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { CreatePartmasterDto } from './create-partmaster.dto';

export class UpdatePartmasterDto extends PartialType(CreatePartmasterDto) {}
