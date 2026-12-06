import { describe, expect, it } from 'vitest';
import {
  clearSavedDetails,
  prefillFields,
  readSavedDetails,
  saveDetails,
  SAVED_DETAILS_KEY,
} from './customer-details';

/** Stands in for the device's localStorage. */
function fakeStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    size: () => values.size,
  };
}

describe('saved customer details', () => {
  it('remembers only the name, phone and address', () => {
    const storage = fakeStorage();
    saveDetails(storage, { name: ' محمد جمال ', phone: ' 01010121080 ', address: ' دكرنس ' });

    expect(JSON.parse(storage.getItem(SAVED_DETAILS_KEY) ?? '{}')).toEqual({
      name: 'محمد جمال',
      phone: '01010121080',
      address: 'دكرنس',
    });
  });

  it('prefills the order form from what the device saved', () => {
    const storage = fakeStorage();
    saveDetails(storage, { name: 'محمد جمال', phone: '01010121080', address: 'دكرنس' });

    expect(prefillFields(readSavedDetails(storage), null)).toEqual({
      customerName: 'محمد جمال',
      phone: '01010121080',
      address: 'دكرنس',
    });
  });

  it('prefers the signed-in account phone over the saved one', () => {
    const saved = { name: 'محمد جمال', phone: '01010121080', address: 'دكرنس' };
    expect(prefillFields(saved, '01111112222').phone).toBe('01111112222');
  });

  it('starts empty on a device that never ordered', () => {
    expect(readSavedDetails(fakeStorage())).toBeNull();
    expect(prefillFields(null, null)).toEqual({ customerName: '', phone: '', address: '' });
  });

  it('clears everything so a shared phone is left clean', () => {
    const storage = fakeStorage();
    saveDetails(storage, { name: 'محمد جمال', phone: '01010121080', address: 'دكرنس' });

    clearSavedDetails(storage);

    expect(storage.getItem(SAVED_DETAILS_KEY)).toBeNull();
    expect(readSavedDetails(storage)).toBeNull();
  });

  it('ignores a corrupted value instead of breaking the form', () => {
    expect(readSavedDetails(fakeStorage({ [SAVED_DETAILS_KEY]: 'not json' }))).toBeNull();
  });
});
