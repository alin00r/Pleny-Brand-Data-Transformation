import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { readFile } from 'fs/promises';
import { resolve } from 'path';
import { Model, Types } from 'mongoose';
import { BrandEntity } from '../entities/brand.entity';

type RawBrandDocument = {
  _id?: string | { $oid?: string };
  [key: string]: any;
};

@Injectable()
export class ImportBrandsScript {
  constructor(@InjectModel(BrandEntity.name) private readonly brandModel: Model<BrandEntity>) {}

  async execute(inputPath = resolve(process.cwd(), 'data', 'brands.json')): Promise<void> {
    const fileContent = await readFile(inputPath, 'utf8');
    const rawBrands = JSON.parse(fileContent) as RawBrandDocument[];

    const importPayload = rawBrands.map((rawBrand) => ({
      ...rawBrand,
      _id: this.resolveObjectId(rawBrand._id),
    }));

    await this.brandModel.collection.deleteMany({});
    await this.brandModel.collection.insertMany(importPayload as never[]);

    console.log(`Imported ${importPayload.length} raw brands from ${inputPath}`);
  }

  private resolveObjectId(value: RawBrandDocument['_id']): Types.ObjectId {
    if (typeof value === 'string') {
      return new Types.ObjectId(value);
    }

    if (value && typeof value === 'object' && typeof value.$oid === 'string') {
      return new Types.ObjectId(value.$oid);
    }

    return new Types.ObjectId();
  }
}