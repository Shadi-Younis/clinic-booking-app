import type { Unsubscribe } from '@clinic/data';

export type StaffAuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; email: string | null; isStaff: boolean };

/** Staff sign-in. The memory backend is always "signed in" as a demo admin. */
export interface StaffAuth {
  onChange(listener: (state: StaffAuthState) => void): Unsubscribe;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

export const demoStaffAuth: StaffAuth = {
  onChange: (listener) => {
    listener({ status: 'signedIn', email: null, isStaff: true });
    return () => undefined;
  },
  signIn: async () => undefined,
  signOut: async () => undefined,
};
