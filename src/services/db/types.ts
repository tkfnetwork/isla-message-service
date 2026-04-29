import type z from 'zod';
import { recordRowValidation } from './validation';

export type RecordRow = z.infer<typeof recordRowValidation>;
