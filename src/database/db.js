import Dexie from 'dexie';

export const db = new Dexie('NjieSissohoDB');
db.version(1).stores({
  // NO & here - we check duplicates in code, not in Dexie
  // Because Employee has no email, Admin has no loginCode
  users: '++id, email, role, loginCode',
  products: '++id, code, size',
  movements: '++id, productId, type, date',
  customers: '++id, code',
  payables: '++id, code, date',
});

// Seed your Excel data - AdminDash needs this!
export async function seedIfEmpty() {
  // ✅ NO USER SEEDING HERE - Signup.jsx creates the CEO
  // If we seed an empty user here, Login will never work

  const count = await db.products.count();
  if (count > 0) return;

  const products = [
    { code: '005', size: '180*200*30', name: 'Hybrid Mattress 005', wholesale: 13500, retail: 15500, minStock: 0 },
    { code: '068', size: '180*200*30', name: 'Hybrid Mattress 068', wholesale: 14000, retail: 16000, minStock: 0 },
    { code: '032', size: '180*200*30', name: 'Hybrid Mattress 032', wholesale: 14500, retail: 16500, minStock: 0 },
    { code: '005', size: '190*200*30', name: 'Hybrid Mattress 005', wholesale: 0, retail: 0, minStock: 0 },
    { code: '068', size: '190*200*30', name: 'Hybrid Mattress 068', wholesale: 0, retail: 0, minStock: 0 },
    { code: '032', size: '190*200*30', name: 'Hybrid Mattress 032', wholesale: 0, retail: 0, minStock: 0 },
    { code: '005', size: '200*200*30', name: 'Hybrid Mattress 005', wholesale: 0, retail: 0, minStock: 0 },
    { code: '068', size: '200*200*30', name: 'Hybrid Mattress 068', wholesale: 0, retail: 0, minStock: 0 },
    { code: '032', size: '200*200*30', name: 'Hybrid Mattress 032', wholesale: 0, retail: 0, minStock: 0 },
  ];
  const ids = await db.products.bulkAdd(products, { allKeys: true });

  await db.movements.bulkAdd([
    { productId: ids[0], type: 'IN', quantity: 257, date: '2026-09-24', user: 'Admin' },
    { productId: ids[1], type: 'IN', quantity: 257, date: '2026-09-24', user: 'Admin' },
    { productId: ids[2], type: 'IN', quantity: 233, date: '2026-09-09', user: 'Admin' },
  ]);

  const customers = [];
  for (let i = 1; i <= 20; i++) {
    customers.push({
      code: `A${String(i).padStart(4, '0')}`,
      firstName: i === 1 ? 'OMAR' : '',
      lastName: '', phone: '', email: '', address: '', balance: 0
    });
  }
  await db.customers.bulkAdd(customers);
}