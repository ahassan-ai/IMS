import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DigitalSignature } from './entities/digital-signature.entity';
import { CreateDigitalSignatureDto } from './dto/digital-signature.dto';

@Injectable()
export class DigitalSignaturesService {
  constructor(
    @InjectRepository(DigitalSignature)
    private signatureRepository: Repository<DigitalSignature>,
  ) {}

  async create(dto: CreateDigitalSignatureDto): Promise<DigitalSignature> {
    const signature = this.signatureRepository.create({
      ...dto,
      signedAt: new Date(),
    });
    return this.signatureRepository.save(signature);
  }

  async findBySource(
    sourceType: string,
    sourceId: string,
  ): Promise<DigitalSignature[]> {
    return this.signatureRepository.find({
      where: { sourceType, sourceId },
      relations: ['user'],
      order: { signedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<DigitalSignature> {
    const sig = await this.signatureRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!sig) throw new NotFoundException(`Digital signature ${id} not found`);
    return sig;
  }

  async remove(id: string): Promise<void> {
    const sig = await this.findOne(id);
    await this.signatureRepository.remove(sig);
  }
}
