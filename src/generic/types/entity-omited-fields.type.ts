export type EntityOmitedFields = '_id' | 'updatedAt' | 'createdAt';

export type EntityOmited<T> = Omit<T, EntityOmitedFields>;
