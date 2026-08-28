// ============================================
// Adecvatny Project - Основная логика (FIXED)
// ============================================

console.log('💜 script.js загружен');

let demoUsers = [];
const cardsContainer = document.getElementById('cardsContainer');

// ДЕМО-ДАННЫЕ (если база не работает)
const DEMO_USERS = [
    { id: 1, name: 'Анна', age: 24, city: 'Москва', bio: 'Обожаю путешествия ❤️', interests: ['Путешествия', 'Кофе'], avatar: '👩‍🦰', lookingFor: 'boyfriend' },
    { id: 2, name: 'Максим', age: 27, city: 'СПб', bio: 'Программист, играю на гитаре 🎸', interests: ['Гитара', 'Кино'], avatar: '🧑‍💻', lookingFor: 'girlfriend' },
    { id: 3, name: 'Екатерина', age: 22, city: 'Казань', bio: 'Люблю походы и настолки 🏕️', interests: ['Походы', 'Настолки'], avatar: '👩‍🦳', lookingFor: 'friends' },
    { id: 4, name: 'Дмитрий', age: 30, city: 'Новосибирск', bio: 'Открыт к новым знакомствам 🤓', interests: ['Наука', 'Мемы'], avatar: '🧑‍🔬', lookingFor: 'random' },
    { id: 5, name: 'Ольга', age: 26, city: 'Екатеринбург', bio: 'Люблю рисовать и уютные вечера 🎨', interests: ['Рисование', 'Йога'], avatar: '👩‍🎨', lookingFor: 'friends' },
];

async function loadUsers() {
    console.log('📊 Загрузка пользователей...');
    
    // Пробуем загрузить из Supabase
    if (window.supabase && typeof window.supabase.from === 'function') {
        try {
            const { data, error } = await window.supabase
                .from('users')
                .select('*')
                .eq('is_visible', true);
            
            if (data && data.length > 0) {
                demoUsers = data.map(u => ({
                    id: u.id,
                    name: u.name,
                    age: u.age,
                    city: u.city,
                    bio: u.bio || '',
                    interests: u.interests || [],
                    avatar: u.avatar || '👤',
                    lookingFor: u.looking_for || 'random'
                }));
                console.log('✅ Загружено из БД:', demoUsers.length);
                renderUsers();
                return;
            }
        } catch (e) {
            console.log('⚠️ Ошибка загрузки из БД, используем демо-данные');
        }
    }
    
    // Используем демо-данные
    demoUsers = DEMO_USERS;
    console.log('✅ Используем демо-данные:', demoUsers.length);
    renderUsers();
}

function renderUsers() {
    if (!cardsContainer) return;
    
    if (demoUsers.length === 0) {
        cardsContainer.innerHTML = `<div style="text-align:center;padding:40px;color:#888;">Нет пользователей</div>`;
        return;
    }
    
    cardsContainer.innerHTML = demoUsers.map(user => `
        <div class="user-card">
            <div class="avatar">${user.avatar}</div>
            <div class="info">
                <h3>${user.name}, <span class="age">${user.age}</span></h3>
                <p class="bio">${user.bio}</p>
                <div class="tags">
                    ${(user.interests || []).map(t => `<span class="tag">#${t}</span>`).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

function switchTab(tab) {
    document.querySelectorAll('.nav a').forEach(el => el.classList.remove('active'));
    if (event && event.target) {
        event.target.closest('a').classList.add('active');
    }
    console.log('📌 Вкладка:', tab);
}

// Запуск
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
});

console.log('💜 Adecvatny Project запущен!');