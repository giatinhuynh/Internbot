import { db } from "./firestoreClient";
import type { UnitOfWork } from "../../domain/repositories/unitOfWork";

export function createUnitOfWork(): UnitOfWork {
  return {
    run: (fn) =>
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      db.runTransaction(async (tx) => {
        return fn({
          // Add repos here as the app grows:
          // userRepo: createUserRepository(tx),
        });
      }),
  };
}
