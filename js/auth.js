class AuthManager {
    static STORAGE_KEY = 'virtual_id_auth';
    static USERS_KEY = 'virtual_id_users';

    static async register(username, password) {
        const users = this.getUsers();
        
        // 检查用户是否存在
        if (users[username]) {
            return { success: false, message: '用户名已存在' };
        }

        // 创建新用户
        const user = {
            username: username,
            password: this.hashPassword(password),
            createdAt: new Date().toISOString(),
            lastLogin: null,
            isActive: true
        };

        users[username] = user;
        this.saveUsers(users);

        return { success: true, message: '注册成功', user: { username: user.username } };
    }

    static async login(username, password) {
        const users = this.getUsers();
        const user = users[username];

        if (!user) {
            return { success: false, message: '用户不存在' };
        }

        if (!user.isActive) {
            return { success: false, message: '账户已被禁用' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: '密码错误' };
        }

        // 更新最后登录时间
        user.lastLogin = new Date().toISOString();
        users[username] = user;
        this.saveUsers(users);

        // 设置当前会话
        this.setCurrentUser(user);

        return { 
            success: true, 
            message: '登录成功', 
            user: { username: user.username, createdAt: user.createdAt }
        };
    }

    static logout() {
        localStorage.removeItem(this.STORAGE_KEY);
    }

    static getCurrentUser() {
        const userData = localStorage.getItem(this.STORAGE_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    static setCurrentUser(user) {
        const userData = {
            username: user.username,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userData));
    }

    static getUsers() {
        try {
            // 首先尝试从 localStorage 获取
            const localUsers = localStorage.getItem(this.USERS_KEY);
            if (localUsers) {
                return JSON.parse(localUsers);
            }

            // 如果 localStorage 中没有，尝试从 data/users.json 加载
            // 注意：这需要 GitHub Actions 预先创建数据文件
            return {};
        } catch (error) {
            console.error('获取用户数据失败:', error);
            return {};
        }
    }

    static saveUsers(users) {
        try {
            // 保存到 localStorage
            localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
            
            // 这里可以添加逻辑将数据同步到 GitHub
            // 在实际实现中，这会通过 GitHub Actions 完成
            this.syncToGitHub(users);
        } catch (error) {
            console.error('保存用户数据失败:', error);
        }
    }

    static hashPassword(password) {
        // 简单哈希函数 - 在生产环境中应该使用更安全的方法
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash.toString();
    }

    static async syncToGitHub(users) {
        // 这个函数会在 GitHub Actions 中实现实际的数据同步
        // 这里只是一个客户端存根
        console.log('用户数据已准备同步:', users);
    }

    // 数据验证方法
    static validateUsername(username) {
        if (username.length < 3) {
            return '用户名至少3个字符';
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return '用户名只能包含字母、数字和下划线';
        }
        return null;
    }

    static validatePassword(password) {
        if (password.length < 6) {
            return '密码至少6个字符';
        }
        return null;
    }
}
