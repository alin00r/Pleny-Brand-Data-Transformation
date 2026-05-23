import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { mkdir, writeFile } from 'fs/promises';
import { dirname, resolve } from 'path';
import { Model } from 'mongoose';
import { BrandEntity } from '../entities/brand.entity';

@Injectable()
export class ExportBrandsScript {
  constructor(@InjectModel(BrandEntity.name) private readonly brandModel: Model<BrandEntity>) {}

  async execute(outputPath = resolve(process.cwd(), 'output', 'brands-export.json')): Promise<void> {
    const brands = await this.brandModel.collection.find({}).sort({ _id: 1 }).toArray();

    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, JSON.stringify(brands, null, 2), 'utf8');

    console.log(`Exported ${brands.length} brands to ${outputPath}`);
  }
}