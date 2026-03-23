export interface Actor {
  uid: string;
  email?: string;
  claims: Record<string, unknown>;
}
