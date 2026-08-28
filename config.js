// ============================================
// Adecvatny Project - Конфигурация
// ============================================

const SUPABASE_CONFIG = {
    // ✅ Project URL (Project ID + .supabase.co)
    url: 'https://rzrzwcybtvvygfgfdxoh.supabase.co',
    
    // ✅ Publishable key (из API Keys)
    key: 'sb_publishable_MyWkZrebsujBDTEkRTbk8Q_zJZSb...'  // ← ВСТАВЬ СВОЙ!
};

window.SUPABASE_CONFIG = SUPABASE_CONFIG;

console.log('✅ config.js загружен');
console.log('📡 URL:', SUPABASE_CONFIG.url);
console.log('🔑 Key:', SUPABASE_CONFIG.key ? 'Есть' : 'Нет');