import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BrandEntity } from '../entities/brand.entity';

type RawBrandRecord = {
    _id: unknown;
    brandName?: string;
    yearFounded?: number;
    headquarters?: string;
    numberOfLocations?: number;
    yearCreated?: number;
    yearsFounded?: number;
    hqAddress?: string;
    brand?: {
        name?: string;
    };
    createdAt?: Date;
    updatedAt?: Date;
};

@Injectable()
export class TransformBrandsScript {

    constructor(
        @InjectModel(BrandEntity.name) private readonly brandModel: Model<BrandEntity>,
    ) {
    }

    async execute(): Promise<void> {
        const rawBrands = (await this.brandModel.collection.find().toArray()) as RawBrandRecord[];

        const bulkOperations: any[] = [];

        for (const rawBrand of rawBrands) {
            try {
                const transformedBrand = this.transformBrand(rawBrand);

                const validatedBrand = new this.brandModel(transformedBrand);
                await validatedBrand.validate();

                bulkOperations.push({
                    updateOne: {
                        filter: {
                            _id: rawBrand._id,
                        },
                        update: {
                            $set: {
                                ...transformedBrand,
                                createdAt: rawBrand.createdAt || new Date(),
                                updatedAt: new Date(),
                            },
                            $unset: {
                                yearCreated: '',
                                yearsFounded: '',
                                hqAddress: '',
                                brand: '',
                            },
                        },
                    },
                });

                console.log(`Validated Brand: ${this.describeId(rawBrand._id)}`);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                console.error(`Validation Failed: ${this.describeId(rawBrand._id)} - ${errorMessage}`);
            }
        }

        if (bulkOperations.length > 0) {
            await this.brandModel.collection.bulkWrite(bulkOperations);

            console.log(`${bulkOperations.length} Brands Updated`);
        }

        console.log('Brands Transformation Completed');
    }
    private transformBrand(rawBrand: RawBrandRecord): Partial<BrandEntity> {
        const brandName = this.readString(rawBrand.brandName) || this.readString(rawBrand.brand?.name) || 'Unknown Brand';
        const headquarters = this.readString(rawBrand.headquarters) || this.readString(rawBrand.hqAddress) || 'Unknown Headquarters';
        const yearFounded = this.readYear(rawBrand.yearFounded, rawBrand.yearCreated, rawBrand.yearsFounded);
        const numberOfLocations = this.readNumber(rawBrand.numberOfLocations);

        return {
            brandName,
            yearFounded,
            headquarters,
            numberOfLocations,
        };
    }
    private readString(value: unknown): string | undefined {
        if (typeof value === 'string' && value.trim().length > 0) {
            return value.trim();
        }

        return undefined;
    }
    private readYear(...values: unknown[]): number {
        for (const value of values) {
            const normalized = this.readInteger(value);

            if (normalized !== undefined && normalized >= 1600 && normalized <= new Date().getFullYear()) {
                return normalized;
            }
        }

        return 1600;
    }
    private readNumber(value: unknown): number {
        const normalized = this.readInteger(value);

        if (normalized !== undefined && normalized >= 1) {
            return normalized;
        }

        return 1;
    }
    private readInteger(value: unknown): number | undefined {
        if (typeof value === 'number' && Number.isInteger(value)) {
            return value;
        }

        if (typeof value === 'string') {
            const parsedValue = Number.parseInt(value, 10);

            if (!Number.isNaN(parsedValue)) {
                return parsedValue;
            }
        }

        return undefined;
    }
    private describeId(value: unknown): string {
        if (typeof value === 'string') {
            return value;
        }

        if (value && typeof value === 'object' && 'toString' in value && typeof value.toString === 'function') {
            return value.toString();
        }

        return 'unknown-id';
    }
}