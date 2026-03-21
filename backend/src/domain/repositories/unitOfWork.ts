// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Add repository interfaces here as the app grows
export interface Repos {
  // userRepo: UserRepository;
}

export interface UnitOfWork {
  run<T>(fn: (repos: Repos) => Promise<T>): Promise<T>;
}
