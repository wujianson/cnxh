class AuthApp {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkExistingSession();
    }

    bindEvents() {
        // 标签页切换
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // 表单提交
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // 退出登录
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });
    }

    switchTab(tabName) {
        // 更新活跃标签按钮
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // 更新活跃表单
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        document.getElementById(`${tabName}Form`).classList.add('active');

        // 清空消息
        this.clearMessage();
    }

    async handleLogin() {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const result = await AuthManager.login(username, password);
            
            if (result.success) {
                this.showMessage('登录成功!', 'success');
                this.showUserPanel(result.user);
                
                // 触发 GitHub Actions 同步
                this.triggerDataSync('login', username);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            this.showMessage('登录过程中发生错误: ' + error.message, 'error');
        }
    }

    async handleRegister() {
        const username = document.getElementById('registerUsername').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            this.showMessage('密码确认不匹配!', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('密码长度至少6位!', 'error');
            return;
        }

        try {
            const result = await AuthManager.register(username, password);
            
            if (result.success) {
                this.showMessage('注册成功!', 'success');
                this.switchTab('login');
                this.clearForm('registerForm');
                
                // 触发 GitHub Actions 数据同步
                this.triggerDataSync('register', username);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            this.showMessage('注册过程中发生错误: ' + error.message, 'error');
        }
    }

    handleLogout() {
        AuthManager.logout();
        this.hideUserPanel();
        this.switchTab('login');
        this.showMessage('已成功退出登录', 'success');
    }

    showUserPanel(user) {
        this.currentUser = user;
        document.getElementById('userGreeting').textContent = user.username;
        document.getElementById('loginTime').textContent = new Date().toLocaleString();
        
        document.querySelector('.auth-container').classList.add('hidden');
        document.getElementById('userPanel').classList.remove('hidden');
    }

    hideUserPanel() {
        this.currentUser = null;
        document.getElementById('userPanel').classList.add('hidden');
        document.querySelector('.auth-container').classList.remove('hidden');
        this.clearForms();
    }

    checkExistingSession() {
        const user = AuthManager.getCurrentUser();
        if (user) {
            this.showUserPanel(user);
        }
    }

    showMessage(message, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = message;
        messageEl.className = `message ${type}`;
        
        setTimeout(() => {
            this.clearMessage();
        }, 5000);
    }

    clearMessage() {
        const messageEl = document.getElementById('message');
        messageEl.textContent = '';
        messageEl.className = 'message';
    }

    clearForm(formId) {
        document.getElementById(formId).reset();
    }

    clearForms() {
        this.clearForm('loginForm');
        this.clearForm('registerForm');
    }

    async triggerDataSync(action, username) {
        try {
            // 使用 GitHub API 触发 Actions 工作流
            const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/dispatches`, {
                method: 'POST',
                headers: {
                    'Authorization': `token ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    event_type: 'user_auth_sync',
                    client_payload: {
                        action: action,
                        username: username,
                        timestamp: new Date().toISOString()
                    }
                })
            });

            if (!response.ok) {
                console.warn('未能触发数据同步:', await response.text());
            }
        } catch (error) {
            console.warn('数据同步请求失败:', error);
        }
    }
}

// 全局配置 (这些应该通过环境变量设置)
const GITHUB_REPO = 'your-username/your-repo';
const GITHUB_TOKEN = 'ghp_your_token_here'; // 实际使用中通过环境变量设置

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new AuthApp();
});
