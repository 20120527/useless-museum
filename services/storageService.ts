import { Product } from '../types';

const STORAGE_KEY = 'useless_museum_products_v1';

// Helper to get IDs from LocalStorage (Simplified to just return null/default)
export const getStoredInfo = () => {
  return { urlCode: null, localCode: null, localBlobId: null };
};

export const saveConnectionInfo = (blobId: string, shortCode: string) => {
  // No-op
};

export const registerShortCode = async (shortCode: string, blobId: string): Promise<void> => {
  // No-op
};

export const resolveShortCode = async (shortCode: string): Promise<string | null> => {
  return null;
};

export const createCloudMuseum = async (initialData: Product[]): Promise<{ blobId: string, shortCode: string }> => {
  // Just return dummy data to satisfy interface if needed, or unused.
  return { blobId: 'local', shortCode: 'LOCAL' };
};

// Fetch data - Pure LocalStorage
export const fetchProducts = async (blobId?: string): Promise<Product[]> => {
  try {
    const local = localStorage.getItem(STORAGE_KEY);
    return local ? JSON.parse(local) : [];
  } catch (error) {
    console.warn('Local storage read failed:', error);
    return [];
  }
};

// Save data - Pure LocalStorage
export const saveProducts = async (products: Product[], blobId?: string | null): Promise<void> => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (e) {
    console.warn('Local storage quota exceeded or error', e);
    alert('儲存失敗：瀏覽器儲存空間不足');
  }
};