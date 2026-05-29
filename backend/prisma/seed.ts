import { PrismaClient, StockMovementType, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@depostok.com' },
    update: {
      name: 'DepoStok Admin',
      role: UserRole.ADMIN,
    },
    create: {
      id: 'seed-admin',
      name: 'DepoStok Admin',
      email: 'admin@depostok.com',
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'depo@depostok.com' },
    update: { name: 'Depo Personeli', role: UserRole.WAREHOUSE_STAFF },
    create: {
      id: 'seed-warehouse-staff',
      name: 'Depo Personeli',
      email: 'depo@depostok.com',
      password: await bcrypt.hash('Depo123!', 12),
      role: UserRole.WAREHOUSE_STAFF,
    },
  });

  await prisma.user.upsert({
    where: { email: 'mudur@depostok.com' },
    update: { name: 'Operasyon Müdürü', role: UserRole.MANAGER },
    create: {
      id: 'seed-manager',
      name: 'Operasyon Müdürü',
      email: 'mudur@depostok.com',
      password: await bcrypt.hash('Mudur123!', 12),
      role: UserRole.MANAGER,
    },
  });

  const split = await prisma.category.upsert({
    where: { id: 'seed-category-split' },
    update: { name: 'Split Klima' },
    create: { id: 'seed-category-split', name: 'Split Klima' },
  });

  const salon = await prisma.category.upsert({
    where: { id: 'seed-category-salon' },
    update: { name: 'Salon Tipi Klima' },
    create: { id: 'seed-category-salon', name: 'Salon Tipi Klima' },
  });

  const vrf = await prisma.category.upsert({
    where: { id: 'seed-category-vrf' },
    update: { name: 'VRF Sistem' },
    create: { id: 'seed-category-vrf', name: 'VRF Sistem' },
  });

  const mainWarehouse = await prisma.warehouseLocation.upsert({
    where: { id: 'seed-location-main-a1' },
    update: {
      name: 'Ana Depo A Koridoru',
      shelfCode: 'A-01',
      description: 'Hızlı sevkiyat rafı',
    },
    create: {
      id: 'seed-location-main-a1',
      name: 'Ana Depo A Koridoru',
      shelfCode: 'A-01',
      description: 'Hızlı sevkiyat rafı',
    },
  });

  const serviceWarehouse = await prisma.warehouseLocation.upsert({
    where: { id: 'seed-location-service-b2' },
    update: {
      name: 'Servis Deposu',
      shelfCode: 'B-02',
      description: 'Servis ekipleri için ayrılan alan',
    },
    create: {
      id: 'seed-location-service-b2',
      name: 'Servis Deposu',
      shelfCode: 'B-02',
      description: 'Servis ekipleri için ayrılan alan',
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { id: 'seed-supplier-iklim' },
    update: {
      name: 'İklim Teknik Tedarik',
      phone: '+90 212 555 10 10',
      email: 'satis@iklimteknik.com',
      address: 'İstanbul',
    },
    create: {
      id: 'seed-supplier-iklim',
      name: 'İklim Teknik Tedarik',
      phone: '+90 212 555 10 10',
      email: 'satis@iklimteknik.com',
      address: 'İstanbul',
    },
  });

  const customer = await prisma.customer.upsert({
    where: { id: 'seed-customer-otel' },
    update: {
      name: 'Mavi Otel İşletmeleri',
      phone: '+90 232 555 22 22',
      email: 'satinalma@maviotel.com',
      address: 'İzmir',
    },
    create: {
      id: 'seed-customer-otel',
      name: 'Mavi Otel İşletmeleri',
      phone: '+90 232 555 22 22',
      email: 'satinalma@maviotel.com',
      address: 'İzmir',
    },
  });

  const products = [
    {
      id: 'seed-product-baymak-12',
      brand: 'Baymak',
      model: 'Elegant Plus 12',
      btu: 12000,
      serialNumber: 'BMK-ELG-12000-001',
      barcode: '8690000000012',
      categoryId: split.id,
      warehouseLocationId: mainWarehouse.id,
      minStock: 5,
      currentStock: 18,
      price: 28500,
      description: 'A++ inverter split klima',
    },
    {
      id: 'seed-product-daikin-18',
      brand: 'Daikin',
      model: 'Sensira FTXF50',
      btu: 18000,
      serialNumber: 'DKN-SNS-18000-001',
      barcode: '8690000000018',
      categoryId: split.id,
      warehouseLocationId: mainWarehouse.id,
      minStock: 4,
      currentStock: 4,
      price: 41200,
      description: 'Kritik stok seviyesinde örnek ürün',
    },
    {
      id: 'seed-product-mitsubishi-salon',
      brand: 'Mitsubishi Electric',
      model: 'PSA-RP100KA',
      btu: 36000,
      serialNumber: 'MTE-SLN-36000-001',
      barcode: '8690000000036',
      categoryId: salon.id,
      warehouseLocationId: serviceWarehouse.id,
      minStock: 2,
      currentStock: 7,
      price: 96500,
      description: 'Salon tipi ticari klima',
    },
    {
      id: 'seed-product-lg-vrf',
      brand: 'LG',
      model: 'Multi V Indoor',
      btu: 24000,
      serialNumber: 'LG-VRF-24000-001',
      barcode: '8690000000024',
      categoryId: vrf.id,
      warehouseLocationId: serviceWarehouse.id,
      minStock: 3,
      currentStock: 2,
      price: 73500,
      description: 'VRF iç ünite',
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {
        ...product,
        deletedAt: null,
      },
      create: product,
    });
  }

  await prisma.stockMovement.upsert({
    where: { id: 'seed-movement-in-1' },
    update: {},
    create: {
      id: 'seed-movement-in-1',
      productId: 'seed-product-baymak-12',
      type: StockMovementType.IN,
      quantity: 10,
      supplierId: supplier.id,
      userId: admin.id,
      vehiclePlate: '34 DST 001',
      note: 'Seed örnek stok girişi',
    },
  });

  await prisma.stockMovement.upsert({
    where: { id: 'seed-movement-out-1' },
    update: {},
    create: {
      id: 'seed-movement-out-1',
      productId: 'seed-product-daikin-18',
      type: StockMovementType.OUT,
      quantity: 2,
      customerId: customer.id,
      userId: admin.id,
      vehiclePlate: '35 DST 002',
      note: 'Seed örnek stok çıkışı',
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
