import { db } from './firestoreClient';
import type { UnitOfWork } from '../../domain/repositories/unitOfWork';

export function createUnitOfWork(): UnitOfWork {
  return {
    run: (fn) =>
      db.runTransaction(async (_tx) => {
        return fn({});
      }),
  };
}
