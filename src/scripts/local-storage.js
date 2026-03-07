const STORAGE_PREFIX = "task-manager";

function storageKey(key) {
  return `${STORAGE_PREFIX}:${key}`;
}

function save(key, data) {
  try {
    const stringfiedData = JSON.stringify(data);

    localStorage.setItem(storageKey(key), stringfiedData);

    return true;
  } catch (error) {
    console.error("Error saving to localStorage:", error);

    return false;
  }
}

function load(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(storageKey(key));

    if (!raw) return defaultValue;

    return JSON.parse(raw);
  } catch (error) {
    console.error("Error loading from localStorage:", error);

    return defaultValue;
  }
}

function remove(key) {
  try {
    localStorage.removeItem(storageKey(key));

    return true;
  } catch (error) {
    console.error("Error removing from localStorage:", error);

    return false;
  }
}

function clearAll() {
  try {
    localStorage.clear();

    return true;
  } catch (error) {
    console.error("Error clearing localStorage:", error);

    return false;
  }
}

function getLength() {
  try {
    return localStorage.length;
  } catch (error) {
    console.error("Error getting length from localStorage:", error);

    return 0;
  }
}

export { save, load, remove, clearAll, getLength };
