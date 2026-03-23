export async function setup(): Promise<void> {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  if (host === undefined || host === '') {
    throw new Error('FIRESTORE_EMULATOR_HOST not set. Run via: pnpm run test:integration');
  }

  try {
    await fetch(`http://${host}/`);
  } catch {
    throw new Error(`Firestore emulator not reachable at ${host}`);
  }
}

export function teardown(): void {
  // firebase emulators:exec handles cleanup
}
