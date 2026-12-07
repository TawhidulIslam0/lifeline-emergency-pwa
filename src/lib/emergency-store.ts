"use client";

export type EmergencyContact = {
  id: string;
  name: string;
  relationship: string;
  phone: string;
};

export type EmergencyProfile = {
  fullName: string;
  bloodType: string;
  allergies: string;
  medications: string;
  conditions: string;
  emergencyNotes: string;
  contacts: EmergencyContact[];
  updatedAt: string;
};

const DB_NAME = "lifeline-emergency-info";
const STORE_NAME = "profile";
const KEY = "current";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
  });
}

export async function loadProfile(): Promise<EmergencyProfile | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(KEY);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve((request.result as EmergencyProfile | undefined) ?? null);
  });
}

export async function saveProfile(profile: EmergencyProfile): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => resolve();
    transaction.objectStore(STORE_NAME).put(profile, KEY);
  });
}

export async function clearProfile(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => resolve();
    transaction.objectStore(STORE_NAME).delete(KEY);
  });
}
