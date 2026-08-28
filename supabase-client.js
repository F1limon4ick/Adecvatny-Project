// ============================================
// Adecvatny Project - Supabase Client (FIXED)
// ============================================

console.log('🚀 Загрузка supabase-client.js...');

// Получаем конфигурацию
const SUPABASE_URL = window.SUPABASE_CONFIG?.url;
const SUPABASE_KEY = window.SUPABASE_CONFIG?.key;

// Проверяем конфигурацию
if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Ошибка: Не найдена конфигурация Supabase!');
    console.error('Проверь, что вставил ключи в index.html');
    
    // Создаём заглушку, чтобы не было ошибок
    window.supabase = {
        auth: { 
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            signUp: () => Promise.resolve({ data: null, error: null }),
            signInWithPassword: () => Promise.resolve({ data: null, error: null }),
            signOut: () => Promise.resolve({ error: null }),
            signInWithOAuth: () => Promise.resolve({ data: null, error: null })
        },
        from: () => ({
            select: () => Promise.resolve({ data: [], error: null }),
            insert: () => Promise.resolve({ data: null, error: null }),
            update: () => Promise.resolve({ data: null, error: null }),
            delete: () => Promise.resolve({ data: null, error: null }),
            eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) })
        })
    };
    console.log('⚠️ Создана заглушка (работает без базы)');
} else {
    try {
        // Проверяем, что supabaseClient существует
        if (typeof supabaseClient === 'undefined') {
            console.error('❌ supabaseClient не загружен!');
            console.error('Проверь подключение SDK в index.html');
            window.supabase = {
                auth: { 
                    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
                    signUp: () => Promise.resolve({ data: null, error: null }),
                    signInWithPassword: () => Promise.resolve({ data: null, error: null }),
                    signOut: () => Promise.resolve({ error: null }),
                    signInWithOAuth: () => Promise.resolve({ data: null, error: null })
                },
                from: () => ({
                    select: () => Promise.resolve({ data: [], error: null }),
                    insert: () => Promise.resolve({ data: null, error: null }),
                    update: () => Promise.resolve({ data: null, error: null }),
                    delete: () => Promise.resolve({ data: null, error: null }),
                    eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) })
                })
            };
        } else {
            // ✅ СОЗДАЁМ КЛИЕНТ
            console.log('📡 Создаём клиент...');
            const client = supabaseClient.createClient(SUPABASE_URL, SUPABASE_KEY);
            window.supabase = client;
            console.log('✅ Supabase клиент создан!');
            console.log('🔍 from:', typeof window.supabase.from);
            console.log('🔍 auth:', typeof window.supabase.auth);
        }
    } catch (error) {
        console.error('❌ Ошибка:', error);
        window.supabase = {
            auth: { 
                getSession: () => Promise.resolve({ data: { session: null }, error: null }),
                signUp: () => Promise.resolve({ data: null, error: null }),
                signInWithPassword: () => Promise.resolve({ data: null, error: null }),
                signOut: () => Promise.resolve({ error: null }),
                signInWithOAuth: () => Promise.resolve({ data: null, error: null })
            },
            from: () => ({
                select: () => Promise.resolve({ data: [], error: null }),
                insert: () => Promise.resolve({ data: null, error: null }),
                update: () => Promise.resolve({ data: null, error: null }),
                delete: () => Promise.resolve({ data: null, error: null }),
                eq: () => ({ select: () => Promise.resolve({ data: [], error: null }) })
            })
        };
    }
}

console.log('✅ supabase-client.js загружен');
console.log('🔍 window.supabase:', typeof window.supabase);;