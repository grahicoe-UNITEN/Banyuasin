import { collection, doc, setDoc, getDocFromServer } from 'firebase/firestore';
import { db } from './firebase';
import { Village } from '../types';
import { rawCsvData } from './rawData';

export async function testConnection() {
  try {
    console.log("Testing Firestore connection...");
    // Attempt to read a dummy document to verify connection/rules
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firestore connection test: Success (or Rules blocked non-existent doc correctly)");
  } catch (error) {
    if (error instanceof Error) {
      console.error("Firestore connection test failed:", error.message);
      if (error.message.includes('the client is offline')) {
        console.error("Please check your network connection or Firebase configuration.");
      }
    }
  }
}

export async function seedVillages() {
  const villagesCol = collection(db, 'villages');
  console.log(`Starting synchronization for ${rawCsvData.length} villages...`);
  
  let addedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < rawCsvData.length; i++) {
    const row = rawCsvData[i];
    const villageId = i + 1;
    const docId = `v${villageId}`;
    
    // Mapping from rawCsvData based on the 42-column structure
    const village: Village = {
      id: villageId,
      name: String(row[0]),
      sub_district: String(row[1]),
      lat: Number(row[30]) || 0,
      lng: Number(row[31]) || 0,
      cluster: Number(row[40]) || 0, 
      kmeans_cluster: Number(row[40]) || 0,
      kmedian_cluster: Number(row[41]) || 0,
      iks19: Number(row[8]) || 0,
      ike19: Number(row[9]) || 0,
      ikl19: Number(row[10]) || 0,
      idm19: Number(row[11]) || 0,
      status19: String(row[12] || ''),
      iks20: Number(row[13]) || 0,
      ike20: Number(row[14]) || 0,
      ikl20: Number(row[15]) || 0,
      idm20: Number(row[16]) || 0,
      status20: String(row[17] || ''),
      iks21: Number(row[18]) || 0,
      ike21: Number(row[19]) || 0,
      ikl21: Number(row[20]) || 0,
      idm21: Number(row[21]) || 0,
      status21: String(row[22] || ''),
      iks22: Number(row[23]) || 0,
      ike22: Number(row[24]) || 0,
      ikl22: Number(row[25]) || 0,
      idm22: Number(row[26]) || 0,
      status22: String(row[27] || ''),
      clinics: 0, 
      markets: Number(row[6]) || 0,
      ikm: Number(row[4]) || 0,
      ukm: Number(row[5]) || 0,
      koperasi: Number(row[7]) || 0,
      schools: 0,
      electricity_coverage: 1,
      area: Number(row[3]) || 0,
      population: Number(String(row[32]).replace(/,/g, '').replace(/"/g, '')) || 0,
    };

    try {
      await setDoc(doc(db, 'villages', docId), village);
      addedCount++;
    } catch (error) {
      console.error(`Failed to sync village ${village.name}:`, error);
      failedCount++;
    }
  }
  
  console.log(`Seeding complete. Success: ${addedCount}, Failed: ${failedCount}`);
  if (failedCount > 0) {
    throw new Error(`Sync completed with ${failedCount} errors.`);
  }
}
