export const DATA_CHANGED_EVENT = 'depostok:data-changed';
const DATA_CHANGED_STORAGE_KEY = 'depostok_data_changed_at';

export function notifyDataChanged(scope = 'all') {
  const detail = { scope, changedAt: Date.now() };
  window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT, { detail }));
  localStorage.setItem(DATA_CHANGED_STORAGE_KEY, JSON.stringify(detail));
}

export function subscribeDataChanged(callback: () => void) {
  const onLocalEvent = () => callback();
  const onStorage = (event: StorageEvent) => {
    if (event.key === DATA_CHANGED_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(DATA_CHANGED_EVENT, onLocalEvent);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener(DATA_CHANGED_EVENT, onLocalEvent);
    window.removeEventListener('storage', onStorage);
  };
}
