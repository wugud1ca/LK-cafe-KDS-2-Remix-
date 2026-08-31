import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { TableZone, UserRole, StationId } from '../../types';
import { QRCodeModal } from '../common/QRCodeModal';
import {
  Store,
  Building2,
  QrCode,
  Users,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Flame
} from 'lucide-react';

interface SettingsModuleProps {
  onOpenClientForTable: (tableId: string) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ onOpenClientForTable }) => {
  const {
    settings,
    updateSettings,
    stations,
    tables,
    addTable,
    removeTable,
    staffList,
    addStaff
  } = useCafe();

  // Settings form state
  const [formSettings, setFormSettings] = useState(settings);
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  // Table modal state
  const [selectedQRTable, setSelectedQRTable] = useState<TableZone | null>(null);
  const [newTableName, setNewTableName] = useState('');
  const [newTableZone, setNewTableZone] = useState('Основной зал');
  const [newTableNumber, setNewTableNumber] = useState(tables.length);
  const [isAddingTable, setIsAddingTable] = useState(false);

  // Staff modal state
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<UserRole>('cook');
  const [newStaffStation, setNewStaffStation] = useState<StationId>('grill');
  const [newStaffPhone, setNewStaffPhone] = useState('+7 (900) 000-00-00');
  const [newStaffPin, setNewStaffPin] = useState('1111');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formSettings);
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  const handleAddNewTable = () => {
    if (!newTableName.trim()) return;
    addTable({
      number: newTableNumber,
      name: newTableName,
      zone: newTableZone,
      isTakeaway: false
    });
    setNewTableName('');
    setIsAddingTable(false);
  };

  const handleAddNewStaff = () => {
    if (!newStaffName.trim()) return;
    addStaff({
      name: newStaffName,
      role: newStaffRole,
      stationId: newStaffRole === 'cook' ? newStaffStation : undefined,
      phone: newStaffPhone,
      pin: newStaffPin,
      active: true
    });
    setNewStaffName('');
    setIsAddingStaff(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto transition-colors duration-200">
      
      {/* 1. Cafe Profile & Legal Info */}
      <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-6 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Профиль заведения и реквизиты принципала</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Данные точки для фискальных чеков и договора с платформой-агентом</p>
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition shadow-lg shadow-orange-600/30 active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Сохранить настройки</span>
          </button>
        </div>

        {isSavedNotice && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>Настройки кафе успешно сохранены!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Название заведения (бренд):</label>
            <input
              type="text"
              value={formSettings.name}
              onChange={e => setFormSettings({ ...formSettings, name: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Слоган / Описание кухни:</label>
            <input
              type="text"
              value={formSettings.slogan}
              onChange={e => setFormSettings({ ...formSettings, slogan: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Фактический адрес:</label>
            <input
              type="text"
              value={formSettings.address}
              onChange={e => setFormSettings({ ...formSettings, address: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Часы работы:</label>
            <input
              type="text"
              value={formSettings.workHours}
              onChange={e => setFormSettings({ ...formSettings, workHours: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">ИНН кафе (Принципала):</label>
            <input
              type="text"
              value={formSettings.inn}
              onChange={e => setFormSettings({ ...formSettings, inn: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">ОГРНИП / ОГРН:</label>
            <input
              type="text"
              value={formSettings.ogrn}
              onChange={e => setFormSettings({ ...formSettings, ogrn: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Расчетный счет для выплат выручки:</label>
            <input
              type="text"
              value={formSettings.bankAccount}
              onChange={e => setFormSettings({ ...formSettings, bankAccount: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Банк и БИК:</label>
            <input
              type="text"
              value={`${formSettings.bankName} (БИК ${formSettings.bik})`}
              onChange={e => setFormSettings({ ...formSettings, bankName: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:border-orange-500"
            />
          </div>
        </div>

        {/* Agent Scheme Fee Settings */}
        <div className="p-4 bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Параметры агентской схемы взаиморасчетов</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-400">Наименование агента:</label>
              <input
                type="text"
                value={formSettings.agentName}
                onChange={e => setFormSettings({ ...formSettings, agentName: e.target.value })}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-400">Комиссия агента (% от заказа):</label>
              <input
                type="number"
                step="0.1"
                value={formSettings.agentFeePercent}
                onChange={e => setFormSettings({ ...formSettings, agentFeePercent: parseFloat(e.target.value) || 0 })}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-400">Фикс. сбор за заказ (₽):</label>
              <input
                type="number"
                value={formSettings.agentFeeFixed}
                onChange={e => setFormSettings({ ...formSettings, agentFeeFixed: parseFloat(e.target.value) || 0 })}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
              />
            </div>
          </div>
        </div>
      </form>

      {/* 2. Cooking Stations Overview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Станции приготовления (Кухонные экраны)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Каждая станция получает свой изолированный экран KDS</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stations.map(st => (
            <div key={st.id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 dark:text-slate-200">{st.name}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  ID: {st.id}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{st.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Tables & QR Code Generator */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Столы, зоны и QR-коды для гостей</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Генерация брендированных QR-кодов для посадочных мест и самовывоза</p>
            </div>
          </div>

          <button
            onClick={() => setIsAddingTable(!isAddingTable)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-md shadow-blue-600/30"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить стол</span>
          </button>
        </div>

        {/* Add Table Form */}
        {isAddingTable && (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl space-y-3 animate-in fade-in">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Параметры нового стола:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                placeholder="Номер стола"
                value={newTableNumber}
                onChange={e => setNewTableNumber(parseInt(e.target.value) || 0)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Название (напр. Стол №9)"
                value={newTableName}
                onChange={e => setNewTableName(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Зона (напр. Веранда)"
                value={newTableZone}
                onChange={e => setNewTableZone(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsAddingTable(false)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
              >
                Отмена
              </button>
              <button
                onClick={handleAddNewTable}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-500"
              >
                Создать
              </button>
            </div>
          </div>
        )}

        {/* Table Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tables.map(table => (
            <div
              key={table.id}
              className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 hover:border-slate-400 dark:hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{table.name}</span>
                  {table.isTakeaway && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      Стойка
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{table.zone}</div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedQRTable(table)}
                  className="p-2 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 hover:bg-orange-500/20 border border-orange-500/20 transition"
                  title="Печать QR-кода"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                {!table.isTakeaway && (
                  <button
                    onClick={() => removeTable(table.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                    title="Удалить"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Staff & Roles */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Сотрудники и доступы к экранам</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Назначение ролей (Владелец, Повар, Экспедитор) и закрепление за станциями</p>
            </div>
          </div>

          <button
            onClick={() => setIsAddingStaff(!isAddingStaff)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/30"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить сотрудника</span>
          </button>
        </div>

        {/* Add Staff Form */}
        {isAddingStaff && (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl space-y-3 animate-in fade-in">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Новый сотрудник:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="ФИО сотрудника"
                value={newStaffName}
                onChange={e => setNewStaffName(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={newStaffRole}
                onChange={e => setNewStaffRole(e.target.value as UserRole)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="owner">Владелец / Администратор</option>
                <option value="cook">Повар / Бармен (Станция)</option>
                <option value="waiter">Официант / Экспедитор</option>
              </select>
              {newStaffRole === 'cook' && (
                <select
                  value={newStaffStation}
                  onChange={e => setNewStaffStation(e.target.value as StationId)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="grill">Станция Гриль</option>
                  <option value="kitchen">Станция Шаурма & Закуски</option>
                  <option value="bar">Бар & Напитки</option>
                  <option value="pack">Упаковка</option>
                </select>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsAddingStaff(false)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
              >
                Отмена
              </button>
              <button
                onClick={handleAddNewStaff}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500"
              >
                Сохранить
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {staffList.map(member => (
            <div key={member.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-200">{member.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="capitalize">
                      {member.role === 'owner' ? '👑 Администратор' : member.role === 'cook' ? '👨‍🍳 Повар' : '🛎️ Экспедитор'}
                    </span>
                    {member.stationId && (
                      <span className="text-amber-600 dark:text-amber-400 font-medium">
                        • {stations.find(s => s.id === member.stationId)?.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  member.active
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {member.active ? 'Активен' : 'В отпуске'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* QR Code Modal */}
      {selectedQRTable && (
        <QRCodeModal
          table={selectedQRTable}
          settings={settings}
          onClose={() => setSelectedQRTable(null)}
          onOpenClientView={onOpenClientForTable}
        />
      )}

    </div>
  );
};
