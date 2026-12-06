export type SavedDetails = {
  name: string;
  phone: string;
  address: string;
};

/** Only these three fields are ever written to the device. Never the cart. */
export const SAVED_DETAILS_KEY = 'makani_customer_details';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * What the order form starts with: the account's phone when someone is signed in,
 * otherwise whatever this device saved last time.
 */
export type OrderFormFields = {
  customerName: string;
  phone: string;
  address: string;
};

export function prefillFields(
  saved: SavedDetails | null,
  accountPhone: string | null,
): OrderFormFields {
  return {
    customerName: saved?.name ?? '',
    phone: accountPhone ?? saved?.phone ?? '',
    address: saved?.address ?? '',
  };
}

export function readSavedDetails(storage: StorageLike | null): SavedDetails | null {
  if (!storage) return null;

  try {
    const raw = storage.getItem(SAVED_DETAILS_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<SavedDetails>;
    const details: SavedDetails = {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
    };

    return details.name || details.phone || details.address ? details : null;
  } catch {
    // A corrupted or hand-edited value is treated as nothing saved.
    return null;
  }
}

export function saveDetails(storage: StorageLike | null, details: SavedDetails): void {
  if (!storage) return;

  try {
    storage.setItem(
      SAVED_DETAILS_KEY,
      JSON.stringify({
        name: details.name.trim(),
        phone: details.phone.trim(),
        address: details.address.trim(),
      }),
    );
  } catch {
    // Private mode and a full quota both just mean nothing is remembered.
  }
}

export function clearSavedDetails(storage: StorageLike | null): void {
  if (!storage) return;

  try {
    storage.removeItem(SAVED_DETAILS_KEY);
  } catch {
    // Nothing to do: the value is unreachable either way.
  }
}
