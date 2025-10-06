const fs = require('fs');
const path = require('path');

class UserDataSync {
    constructor() {
        this.usersFile = path.join(__dirname, '../data/users.json');
        this.init();
    }

    init() {
        // 确保数据目录存在
        const dataDir = path.dirname(this.usersFile);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        
        // 初始化用户文件如果不存在
        if (!fs.existsSync(this.usersFile)) {
            this.saveUsers({});
        }
    }

    loadUsers() {
        try {
            const data = fs.readFileSync(this.usersFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('加载用户数据失败:', error);
            return {};
        }
    }

    saveUsers(users) {
        try {
            const data = JSON.stringify(users, null, 2);
            fs.writeFileSync(this.usersFile, data, 'utf8');
            console.log('用户数据已保存');
        } catch (error) {
            console.error('保存用户数据失败:', error);
        }
    }

    // 合并用户数据（在实际实现中会更复杂）
    mergeUserData() {
        const currentUsers = this.loadUsers();
        // 这里可以添加从其他源合并数据的逻辑
        return currentUsers;
    }

    // 验证用户数据完整性
    validateUsers(users) {
        const validated = {};
        
        for (const [username, user] of Object.entries(users)) {
            if (username && user && user.username) {
                validated[username] = user;
            }
        }
        
        return validated;
    }
}

// 执行数据同步
const sync = new UserDataSync();
const users = sync.mergeUserData();
const validatedUsers = sync.validateUsers(users);
sync.saveUsers(validatedUsers);

console.log(`已同步 ${Object.keys(validatedUsers).length} 个用户`);
