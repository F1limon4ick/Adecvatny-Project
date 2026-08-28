// ============================================
// Adecvatny Project - Авторизация (FIXED)
// ============================================

console.log('🔐 auth.js загружен');

class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.isAnonymous = false;
        this.init();
    }

    async init() {
        try {
            console.log('🔐 Инициализация авторизации...');
            
            if (!window.supabase) {
                console.error('❌ window.supabase не определён!');
                return;
            }
            
            if (!window.supabase.auth) {
                console.error('❌ window.supabase.auth не определён!');
                return;
            }
            
            // ✅ ПРОВЕРКА: получаем сессию с защитой от null
            const { data, error } = await window.supabase.auth.getSession();
            
            if (error) {
                console.error('❌ Ошибка получения сессии:', error);
                return;
            }
            
            // ✅ ВАЖНО: проверяем, что data и session существуют
            if (data && data.session && data.session.user) {
                console.log('✅ Найдена активная сессия');
                this.currentUser = data.session.user;
                this.updateUI();
                document.dispatchEvent(new CustomEvent('userLoggedIn', { 
                    detail: { user: this.currentUser } 
                }));
            } else {
                console.log('ℹ️ Нет активной сессии (user = null)');
                // Убеждаемся, что currentUser = null
                this.currentUser = null;
                this.updateUI();
            }
        } catch (error) {
            console.error('❌ Ошибка инициализации:', error);
            // При любой ошибке сбрасываем пользователя
            this.currentUser = null;
            this.updateUI();
        }
        
        this.setupEvents();
    }

    setupEvents() {
        // Форма входа
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.loginWithEmail(e);
            });
        }

        // Форма регистрации
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.registerWithEmail(e);
            });
        }

        // Кнопка "Войти как гость"
        const guestBtn = document.querySelector('[onclick*="guestLogin"]');
        if (guestBtn) {
            guestBtn.addEventListener('click', () => {
                this.guestLogin();
            });
        }
    }

    // ===== РЕГИСТРАЦИЯ =====

    async registerWithEmail(e) {
        e.preventDefault();
        const form = e.target;
        const email = form.querySelector('#regEmail')?.value?.trim() || '';
        const password = form.querySelector('#regPassword')?.value || '';
        const name = form.querySelector('#regName')?.value?.trim() || '';

        if (password.length < 6) {
            this.showNotification('❌ Пароль минимум 6 символов', 'error');
            return;
        }

        if (!email || !password) {
            this.showNotification('❌ Заполни все поля', 'error');
            return;
        }

        try {
            if (!window.supabase || !window.supabase.auth) {
                this.showNotification('❌ Supabase не инициализирован', 'error');
                return;
            }

            const { data, error } = await window.supabase.auth.signUp({
                email: email,
                password: password,
                options: { 
                    data: { 
                        name: name,
                        email: email
                    } 
                }
            });

            if (error) throw error;

            // ✅ ПРОВЕРКА: есть ли пользователь
            if (data && data.user) {
                console.log('✅ Пользователь создан:', data.user.email);
                this.currentUser = data.user;
                localStorage.setItem('adecvatny_session', JSON.stringify(this.currentUser));
                this.updateUI();
                this.closeAuthModal();
                this.showNotification('✅ Регистрация успешна!', 'success');
                form.reset();
                
                // Создаём профиль в БД
                await this.createUserProfile(data.user.id, name, email);
                
                document.dispatchEvent(new CustomEvent('userLoggedIn', { 
                    detail: { user: this.currentUser } 
                }));
            } else {
                this.showNotification('⚠️ Проверь почту для подтверждения', 'success');
            }
        } catch (error) {
            console.error('Ошибка регистрации:', error);
            this.showNotification('❌ Ошибка: ' + error.message, 'error');
        }
    }

    // ===== СОЗДАНИЕ ПРОФИЛЯ =====

    async createUserProfile(userId, name, email) {
        try {
            if (!window.supabase || !window.supabase.from) return;
            
            const avatar = ['👨', '👩', '🧑', '👱', '👩‍🦰', '🧑‍🦱', '👨‍🦰', '👩‍🦳'][Math.floor(Math.random() * 8)];
            
            const { error } = await window.supabase
                .from('users')
                .insert({
                    id: userId,
                    email: email,
                    name: name,
                    nickname: name.toLowerCase().replace(/\s/g, '_') + '_' + Math.floor(Math.random() * 1000),
                    avatar: avatar,
                    bio: 'Новый пользователь Adecvatny Project! 🌟',
                    interests: ['Общение', 'Новые знакомства'],
                    looking_for: 'random',
                    is_anonymous: false,
                    is_visible: true,
                    created_at: new Date().toISOString()
                });
            
            if (error) {
                console.warn('⚠️ Ошибка создания профиля:', error);
            } else {
                console.log('✅ Профиль создан');
            }
        } catch (e) {
            console.warn('⚠️ Не удалось создать профиль:', e);
        }
    }

    // ===== ВХОД ПО ПОЧТЕ =====

    async loginWithEmail(e) {
        e.preventDefault();
        const form = e.target;
        const email = form.querySelector('#loginEmail')?.value?.trim() || '';
        const password = form.querySelector('#loginPassword')?.value || '';

        if (!email || !password) {
            this.showNotification('❌ Заполни все поля', 'error');
            return;
        }

        try {
            if (!window.supabase || !window.supabase.auth) {
                this.showNotification('❌ Supabase не инициализирован', 'error');
                return;
            }

            const { data, error } = await window.supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            // ✅ ПРОВЕРКА: есть ли пользователь
            if (data && data.user) {
                console.log('✅ Вход выполнен:', data.user.email);
                this.currentUser = data.user;
                localStorage.setItem('adecvatny_session', JSON.stringify(this.currentUser));
                this.updateUI();
                this.closeAuthModal();
                this.showNotification('✅ Добро пожаловать!', 'success');
                form.reset();
                document.dispatchEvent(new CustomEvent('userLoggedIn', { 
                    detail: { user: this.currentUser } 
                }));
            }
        } catch (error) {
            console.error('Ошибка входа:', error);
            this.showNotification('❌ Ошибка: ' + error.message, 'error');
        }
    }

    // ===== СОЦИАЛЬНЫЙ ВХОД =====

    async socialLogin(provider) {
        try {
            if (!window.supabase || !window.supabase.auth) {
                this.showNotification('❌ Supabase не инициализирован', 'error');
                return;
            }

            const redirectTo = window.location.origin + window.location.pathname;
            
            const { data, error } = await window.supabase.auth.signInWithOAuth({
                provider: provider,
                options: { 
                    redirectTo: redirectTo
                }
            });

            if (error) throw error;
            
            // При успешном входе пользователь будет перенаправлен
            this.showNotification('✅ Вход через ' + provider, 'success');
        } catch (error) {
            console.error('Ошибка социального входа:', error);
            this.showNotification('❌ Ошибка: ' + error.message, 'error');
        }
    }

    // ===== ГОСТЕВОЙ ВХОД =====

    guestLogin() {
        const guestUser = {
            id: 'guest_' + Date.now(),
            name: 'Гость',
            email: null,
            isGuest: true,
            avatar: '👤',
            created_at: new Date().toISOString()
        };
        
        this.currentUser = guestUser;
        localStorage.setItem('adecvatny_session', JSON.stringify(guestUser));
        this.updateUI();
        this.closeAuthModal();
        this.showNotification('👤 Вы вошли как гость', 'success');
        document.dispatchEvent(new CustomEvent('userLoggedIn', { 
            detail: { user: this.currentUser } 
        }));
    }

    // ===== ВЫХОД =====

    async logout() {
        try {
            if (window.supabase && window.supabase.auth) {
                await window.supabase.auth.signOut();
            }
        } catch (e) {
            console.warn('Ошибка при выходе:', e);
        }
        
        this.currentUser = null;
        localStorage.removeItem('adecvatny_session');
        this.updateUI();
        this.showNotification('👋 Вы вышли', 'success');
        document.dispatchEvent(new CustomEvent('userLoggedOut'));
    }

    // ===== ОБНОВЛЕНИЕ UI =====

    updateUI() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');

        if (this.currentUser) {
            if (authButtons) authButtons.style.display = 'none';
            if (userMenu) userMenu.style.display = 'flex';
            if (userName) {
                const displayName = this.currentUser.isGuest ? '👤 Гость' : 
                                   (this.currentUser.email || this.currentUser.name || 'Пользователь');
                userName.textContent = displayName;
            }
        } else {
            if (authButtons) authButtons.style.display = 'flex';
            if (userMenu) userMenu.style.display = 'none';
        }
    }

    // ===== МОДАЛЬНЫЕ ОКНА =====

    openAuthModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeAuthModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    // ===== УВЕДОМЛЕНИЯ =====

    showNotification(message, type = 'success') {
        const container = document.getElementById('notificationContainer');
        if (!container) {
            // Если контейнера нет, создаём временный
            const div = document.createElement('div');
            div.id = 'notificationContainer';
            document.body.appendChild(div);
        }
        
        const notifContainer = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = 'notification ' + type;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notif-close">&times;</button>
        `;
        notifContainer.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) notification.remove();
        }, 4000);
        
        notification.querySelector('.notif-close').addEventListener('click', () => {
            notification.remove();
        });
    }
}

// ===== СОЗДАЁМ ЭКЗЕМПЛЯР =====
const auth = new AuthSystem();

// Делаем функции глобальными
window.auth = auth;
window.openAuthModal = () => auth.openAuthModal();
window.closeAuthModal = () => auth.closeAuthModal();

console.log('🔐 Авторизация готова');