import {
  Account,
  Venue,
  VenueMembership,
  VenueInvite,
  AuditSecurityLog,
  VenueRole,
  PermissionKey
} from '../types';

export const DEFAULT_ROLE_PERMISSIONS: Record<VenueRole, PermissionKey[]> = {
  owner: [
    'view_dashboard',
    'edit_menu',
    'manage_stop_list',
    'view_orders',
    'manage_order_status',
    'manage_staff',
    'view_reports',
    'manage_settings',
    'view_finances',
    'warehouse_operations'
  ],
  manager: [
    'view_dashboard',
    'edit_menu',
    'manage_stop_list',
    'view_orders',
    'manage_order_status',
    'manage_staff',
    'view_reports',
    'view_finances',
    'warehouse_operations'
  ],
  cashier: [
    'view_dashboard',
    'manage_stop_list',
    'view_orders',
    'manage_order_status'
  ],
  barista: [
    'view_dashboard',
    'manage_stop_list',
    'view_orders',
    'manage_order_status',
    'warehouse_operations'
  ],
  waiter: [
    'view_dashboard',
    'view_orders',
    'manage_order_status'
  ],
  kitchen: [
    'view_dashboard',
    'manage_stop_list',
    'view_orders',
    'manage_order_status'
  ],
  accountant: [
    'view_dashboard',
    'view_reports',
    'view_finances'
  ],
  demo: [
    'view_dashboard',
    'view_orders',
    'view_reports'
  ]
};

export const ROLE_LABELS: Record<VenueRole, { label: string; description: string; badgeColor: string; icon: string }> = {
  owner: {
    label: 'Владелец точки',
    description: 'Полный доступ: меню, склад, финансы, сотрудники, настройки и юр. реквизиты',
    badgeColor: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    icon: '👑'
  },
  manager: {
    label: 'Управляющий',
    description: 'Операционный доступ: меню, склад, заказы, сотрудники смены и отчеты',
    badgeColor: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    icon: '💼'
  },
  cashier: {
    label: 'Кассир',
    description: 'Прием и фискализация заказов, проведение оплат, стоп-лист',
    badgeColor: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    icon: '💰'
  },
  barista: {
    label: 'Бариста',
    description: 'Работа с очередью напитков, KDS-экран бара, управление наличием',
    badgeColor: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    icon: '☕'
  },
  waiter: {
    label: 'Официант / Выдача',
    description: 'Обслуживание столов, выдача заказов гостям, статусы доставки',
    badgeColor: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    icon: '🛎️'
  },
  kitchen: {
    label: 'Кухня (Повар)',
    description: 'KDS-экран кухни, таймеры готовности, статусы приготовления',
    badgeColor: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
    icon: '👨‍🍳'
  },
  accountant: {
    label: 'Бухгалтер точки',
    description: 'Финансовые отчеты, сверки с платформой, чеки ФЗ-54, выгрузки',
    badgeColor: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    icon: '📊'
  },
  demo: {
    label: 'Демо-режим',
    description: 'Ознакомительный доступ для стажеров или тестирования интерфейса',
    badgeColor: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    icon: '🧪'
  }
};

export const PERMISSION_LABELS: Record<PermissionKey, string> = {
  view_dashboard: 'Просмотр сводки смены (Dashboard)',
  edit_menu: 'Редактирование меню и цен',
  manage_stop_list: 'Управление стоп-листом и наличием',
  view_orders: 'Просмотр входящих заказов',
  manage_order_status: 'Смена статусов приготовления и выдачи',
  manage_staff: 'Управление сотрудниками и приглашениями',
  view_reports: 'Аналитика продаж и отчеты',
  manage_settings: 'Настройки точки и реквизиты',
  view_finances: 'Финансовые взаиморасчеты и выплаты',
  warehouse_operations: 'Складские операции (FIFO приёмка и списание)'
};

export const initialVenues: Venue[] = [
  {
    venueId: 'point-delta',
    brandName: 'Кофе-точка Grab & Go (БЦ Дельта)',
    legalName: 'ИП Смирнов Алексей Дмитриевич',
    inn: '772839401923',
    address: 'г. Москва, ул. Ленинская Слобода, 26, БЦ «Дельта» (1 этаж)',
    status: 'active',
    type: 'coffee_point',
    phone: '+7 (495) 789-32-10'
  },
  {
    venueId: 'point-flagship',
    brandName: 'Craft Grill & Coffee (Флагман Покровка)',
    legalName: 'ООО «Крафт Гриль Холдинг»',
    inn: '7709845120',
    address: 'г. Москва, ул. Большая Покровская, д. 14/2',
    status: 'active',
    type: 'cafe_bistro',
    phone: '+7 (495) 123-45-67'
  },
  {
    venueId: 'point-bakery',
    brandName: 'Пекарня & Кофе (Новый Арбат)',
    legalName: 'ИП Смирнов Алексей Дмитриевич',
    inn: '772839401923',
    address: 'г. Москва, ул. Новый Арбат, д. 15 (ТЦ Арбатский)',
    status: 'active',
    type: 'bakery',
    phone: '+7 (495) 987-65-43'
  }
];

export const initialAccounts: Account[] = [
  {
    accountId: 'acc-owner',
    phone: '+7 (916) 111-22-33',
    phoneVerified: true,
    firstName: 'Алексей',
    lastName: 'Смирнов',
    status: 'active',
    lastLoginAt: '2026-09-01T13:20:00Z',
    createdAt: '2026-01-10T10:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    email: 'alex.smirnov@craftpoint.ru'
  },
  {
    accountId: 'acc-manager',
    phone: '+7 (916) 777-88-99',
    phoneVerified: true,
    firstName: 'Елена',
    lastName: 'Васильева',
    status: 'active',
    lastLoginAt: '2026-09-01T12:45:00Z',
    createdAt: '2026-02-15T11:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    email: 'elena.v@craftpoint.ru'
  },
  {
    accountId: 'acc-barista',
    phone: '+7 (926) 222-33-44',
    phoneVerified: true,
    firstName: 'Дамир',
    lastName: 'Хабибов',
    status: 'active',
    lastLoginAt: '2026-09-01T08:00:00Z',
    createdAt: '2026-03-01T09:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    accountId: 'acc-cook',
    phone: '+7 (903) 333-44-55',
    phoneVerified: true,
    firstName: 'Антон',
    lastName: 'Волков',
    status: 'active',
    lastLoginAt: '2026-09-01T07:45:00Z',
    createdAt: '2026-03-10T14:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    accountId: 'acc-waiter',
    phone: '+7 (925) 555-66-77',
    phoneVerified: true,
    firstName: 'Иван',
    lastName: 'Кузнецов',
    status: 'active',
    lastLoginAt: '2026-09-01T10:15:00Z',
    createdAt: '2026-04-05T12:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
  },
  {
    accountId: 'acc-cashier',
    phone: '+7 (903) 555-11-22',
    phoneVerified: true,
    firstName: 'Мария',
    lastName: 'Орлова',
    status: 'active',
    lastLoginAt: '2026-09-01T08:30:00Z',
    createdAt: '2026-04-18T10:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  {
    accountId: 'acc-accountant',
    phone: '+7 (915) 333-77-88',
    phoneVerified: true,
    firstName: 'Ольга',
    lastName: 'Семенова',
    status: 'active',
    lastLoginAt: '2026-09-01T11:00:00Z',
    createdAt: '2026-02-01T16:00:00Z',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  },
  {
    accountId: 'acc-new-empty',
    phone: '+7 (999) 000-11-22',
    phoneVerified: true,
    firstName: 'Станислав',
    lastName: 'Громов',
    status: 'active',
    lastLoginAt: '2026-09-01T06:00:00Z',
    createdAt: '2026-09-01T06:00:00Z'
  },
  {
    accountId: 'acc-invited',
    phone: '+7 (999) 888-00-11',
    phoneVerified: true,
    firstName: 'Анна',
    lastName: 'Смирнова',
    status: 'active',
    lastLoginAt: '2026-09-01T06:30:00Z',
    createdAt: '2026-08-30T10:00:00Z'
  }
];

export const initialMemberships: VenueMembership[] = [
  // Алексей Смирнов (Owner) has access to all 3 venues
  {
    membershipId: 'mem-1',
    accountId: 'acc-owner',
    venueId: 'point-delta',
    role: 'owner',
    permissions: DEFAULT_ROLE_PERMISSIONS.owner,
    status: 'active',
    createdAt: '2026-01-10T10:00:00Z',
    lastUsedAt: '2026-09-01T13:20:00Z'
  },
  {
    membershipId: 'mem-2',
    accountId: 'acc-owner',
    venueId: 'point-flagship',
    role: 'owner',
    permissions: DEFAULT_ROLE_PERMISSIONS.owner,
    status: 'active',
    createdAt: '2026-01-10T10:00:00Z',
    lastUsedAt: '2026-08-31T18:00:00Z'
  },
  {
    membershipId: 'mem-3',
    accountId: 'acc-owner',
    venueId: 'point-bakery',
    role: 'owner',
    permissions: DEFAULT_ROLE_PERMISSIONS.owner,
    status: 'active',
    createdAt: '2026-05-01T10:00:00Z',
    lastUsedAt: '2026-08-28T12:00:00Z'
  },

  // Елена Васильева (Manager in point-flagship)
  {
    membershipId: 'mem-4',
    accountId: 'acc-manager',
    venueId: 'point-flagship',
    role: 'manager',
    permissions: DEFAULT_ROLE_PERMISSIONS.manager,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-02-15T11:00:00Z',
    lastUsedAt: '2026-09-01T12:45:00Z'
  },

  // Дамир Хабибов (Barista in point-delta)
  {
    membershipId: 'mem-5',
    accountId: 'acc-barista',
    venueId: 'point-delta',
    role: 'barista',
    permissions: DEFAULT_ROLE_PERMISSIONS.barista,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-03-01T09:00:00Z',
    lastUsedAt: '2026-09-01T08:00:00Z',
    stationId: 'bar'
  },

  // Антон Волков (Kitchen in point-flagship)
  {
    membershipId: 'mem-6',
    accountId: 'acc-cook',
    venueId: 'point-flagship',
    role: 'kitchen',
    permissions: DEFAULT_ROLE_PERMISSIONS.kitchen,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-03-10T14:00:00Z',
    lastUsedAt: '2026-09-01T07:45:00Z',
    stationId: 'grill'
  },

  // Иван Кузнецов (Waiter in point-flagship)
  {
    membershipId: 'mem-7',
    accountId: 'acc-waiter',
    venueId: 'point-flagship',
    role: 'waiter',
    permissions: DEFAULT_ROLE_PERMISSIONS.waiter,
    status: 'active',
    invitedBy: 'acc-manager',
    invitedByName: 'Елена Васильева',
    createdAt: '2026-04-05T12:00:00Z',
    lastUsedAt: '2026-09-01T10:15:00Z',
    stationId: 'pack'
  },

  // Мария Орлова (Cashier in point-delta)
  {
    membershipId: 'mem-8',
    accountId: 'acc-cashier',
    venueId: 'point-delta',
    role: 'cashier',
    permissions: DEFAULT_ROLE_PERMISSIONS.cashier,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-04-18T10:00:00Z',
    lastUsedAt: '2026-09-01T08:30:00Z'
  },

  // Ольга Семенова (Accountant in point-delta & point-flagship)
  {
    membershipId: 'mem-9',
    accountId: 'acc-accountant',
    venueId: 'point-delta',
    role: 'accountant',
    permissions: DEFAULT_ROLE_PERMISSIONS.accountant,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-02-01T16:00:00Z',
    lastUsedAt: '2026-09-01T11:00:00Z'
  },
  {
    membershipId: 'mem-10',
    accountId: 'acc-accountant',
    venueId: 'point-flagship',
    role: 'accountant',
    permissions: DEFAULT_ROLE_PERMISSIONS.accountant,
    status: 'active',
    invitedBy: 'acc-owner',
    invitedByName: 'Алексей Смирнов',
    createdAt: '2026-02-01T16:00:00Z',
    lastUsedAt: '2026-08-30T15:00:00Z'
  }
];

export const initialInvites: VenueInvite[] = [
  {
    inviteId: 'inv-1',
    venueId: 'point-delta',
    venueName: 'Кофе-точка Grab & Go (БЦ Дельта)',
    venueAddress: 'г. Москва, ул. Ленинская Слобода, 26, БЦ «Дельта»',
    phone: '+7 (999) 888-00-11',
    firstName: 'Анна',
    role: 'barista',
    permissions: DEFAULT_ROLE_PERMISSIONS.barista,
    code: 'INV-7734',
    createdBy: 'acc-owner',
    createdByName: 'Алексей Смирнов',
    status: 'pending',
    expiresAt: '2026-09-08T23:59:59Z',
    createdAt: '2026-09-01T06:00:00Z'
  },
  {
    inviteId: 'inv-2',
    venueId: 'point-flagship',
    venueName: 'Craft Grill & Coffee (Флагман Покровка)',
    venueAddress: 'г. Москва, ул. Большая Покровская, д. 14/2',
    phone: '+7 (999) 555-44-33',
    firstName: 'Кирилл',
    role: 'waiter',
    permissions: DEFAULT_ROLE_PERMISSIONS.waiter,
    code: 'INV-9021',
    createdBy: 'acc-manager',
    createdByName: 'Елена Васильева',
    status: 'pending',
    expiresAt: '2026-09-07T18:00:00Z',
    createdAt: '2026-08-31T14:20:00Z'
  }
];

export const initialAuditSecurityLogs: AuditSecurityLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-09-01T13:20:00Z',
    venueId: 'point-delta',
    actorAccountId: 'acc-owner',
    actorName: 'Алексей Смирнов',
    actorRole: 'Владелец',
    action: 'login_sms_success',
    details: 'Успешная SMS-авторизация (сессия продлена на 30 дн.)',
    ip: '178.62.204.18'
  },
  {
    id: 'log-2',
    timestamp: '2026-09-01T06:00:00Z',
    venueId: 'point-delta',
    actorAccountId: 'acc-owner',
    actorName: 'Алексей Смирнов',
    actorRole: 'Владелец',
    action: 'invite_created',
    targetUserName: 'Анна (+7 (999) 888-00-11)',
    details: 'Создано приглашение на роль «Бариста» (код INV-7734)',
    ip: '178.62.204.18'
  },
  {
    id: 'log-3',
    timestamp: '2026-09-01T08:00:00Z',
    venueId: 'point-delta',
    actorAccountId: 'acc-barista',
    actorName: 'Дамир Хабибов',
    actorRole: 'Бариста',
    action: 'login_sms_success',
    details: 'Вход на рабочей смене по коду SMS',
    ip: '94.25.172.90'
  },
  {
    id: 'log-4',
    timestamp: '2026-08-31T14:20:00Z',
    venueId: 'point-flagship',
    actorAccountId: 'acc-manager',
    actorName: 'Елена Васильева',
    actorRole: 'Управляющий',
    action: 'invite_created',
    targetUserName: 'Кирилл (+7 (999) 555-44-33)',
    details: 'Создано приглашение на роль «Официант» (код INV-9021)',
    ip: '213.87.161.42'
  }
];
