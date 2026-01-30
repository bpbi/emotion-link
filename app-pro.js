/**
 * 情绪直传 - 专业版
 * 无emoji，使用Lucide图标
 */

// ==========================================
// 数据定义
// ==========================================

const STATUS_LIST = {
    negative: [
        { id: 'tired', text: '累了', icon: 'cloud', color: 'blue' },
        { id: 'annoyed', text: '烦躁', icon: 'cloud-rain', color: 'purple' },
        { id: 'bored', text: '无聊', icon: 'moon', color: 'orange' },
        { id: 'stressed', text: '压力大', icon: 'activity', color: 'pink' },
        { id: 'sad', text: '难过', icon: 'cloud-drizzle', color: 'blue' },
        { id: 'anxious', text: '焦虑', icon: 'alert-circle', color: 'orange' }
    ],
    positive: [
        { id: 'happy', text: '开心', icon: 'sun', color: 'green' },
        { id: 'relaxed', text: '放松', icon: 'coffee', color: 'blue' },
        { id: 'excited', text: '兴奋', icon: 'zap', color: 'orange' },
        { id: 'fulfilled', text: '充实', icon: 'star', color: 'purple' },
        { id: 'grateful', text: '感恩', icon: 'heart', color: 'pink' },
        { id: 'peaceful', text: '平静', icon: 'sunset', color: 'blue' }
    ]
};

const QUICK_STATUS = {
    thinking: { text: '想你了', icon: 'heart' },
    safe: { text: '平安', icon: 'shield-check' },
    busy: { text: '忙碌中', icon: 'briefcase' },
    free: { text: '有空', icon: 'coffee' }
};

const RELATION_CONFIG = {
    lover: { name: '恋人', icon: 'heart', color: 'pink' },
    family: { name: '家人', icon: 'home', color: 'blue' },
    friend: { name: '挚友', icon: 'users', color: 'green' }
};

// ==========================================
// 应用状态
// ==========================================

let appState = {
    currentUser: null,
    relations: [],
    customStatus: [],
    currentRelation: null,
    pendingSend: null,
    stats: {
        streak: 0,
        totalSent: 0,
        lastActiveDate: null
    },
    settings: {
        notification: true
    }
};

// ==========================================
// 初始化
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    loadAppData();
    initLucideIcons();
    initUI();
    showSplashScreen();
});

function initLucideIcons() {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function showSplashScreen() {
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        
        if (typeof gsap !== 'undefined') {
            gsap.to(splash, {
                opacity: 0,
                duration: 0.4,
                onComplete: () => {
                    splash.classList.remove('active');
                    splash.style.opacity = '';
                    
                    if (appState.currentUser) {
                        showScreen('main-screen');
                        initLucideIcons();
                    } else {
                        showScreen('welcome-screen');
                        initLucideIcons();
                    }
                }
            });
        } else {
            splash.classList.remove('active');
            showScreen(appState.currentUser ? 'main-screen' : 'welcome-screen');
            initLucideIcons();
        }
    }, 1500);
}

function initUI() {
    renderStatusButtons();
    renderRelationsList();
    renderCustomStatus();
    updateUserDisplay();
    updateStatsDisplay();
}

// ==========================================
// 数据持久化
// ==========================================

function loadAppData() {
    const saved = localStorage.getItem('emotionLinkPro');
    if (saved) {
        try {
            appState = { ...appState, ...JSON.parse(saved) };
        } catch (e) {
            console.error('Load error:', e);
        }
    }
}

function saveAppData() {
    localStorage.setItem('emotionLinkPro', JSON.stringify(appState));
}

// ==========================================
// 屏幕/页面导航
// ==========================================

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    initLucideIcons();
}

function showPage(pageId) {
    const current = document.querySelector('.page.active');
    const next = document.getElementById(`${pageId}-page`);
    
    if (current === next) return;
    
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === pageId);
    });
    
    if (typeof gsap !== 'undefined' && current) {
        gsap.to(current, {
            opacity: 0,
            x: -20,
            duration: 0.15,
            onComplete: () => {
                current.classList.remove('active');
                current.style.cssText = '';
                next.classList.add('active');
                initLucideIcons();
                gsap.fromTo(next, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.2 });
            }
        });
    } else {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        next.classList.add('active');
        initLucideIcons();
    }
}

// ==========================================
// 模态框
// ==========================================

function showModal(id) {
    const modal = document.getElementById(id);
    modal.classList.add('show');
    initLucideIcons();
    
    if (typeof gsap !== 'undefined') {
        const content = modal.querySelector('.modal-content');
        if (content) {
            gsap.fromTo(content,
                { scale: 0.9, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(1.5)" }
            );
        }
    }
}

function hideModal(id) {
    const modal = document.getElementById(id);
    modal.classList.remove('show');
}

function showLoginModal() { showModal('login-modal'); }
function showAddStatusModal() { 
    showModal('add-status-modal'); 
    document.getElementById('new-status-text').value = '';
}
function showSettingsModal() { showModal('settings-modal'); }
function showAbout() { showToast('情绪直传 v3.0 专业版'); }

// ==========================================
// 用户系统
// ==========================================

function quickStart() {
    const phone = document.getElementById('phone-input').value.trim() || '13800138000';
    
    appState.currentUser = {
        id: 'user_' + Date.now(),
        phone: phone,
        nickname: '用户' + phone.slice(-4),
        createdAt: new Date().toISOString()
    };
    
    saveAppData();
    hideModal('login-modal');
    showScreen('main-screen');
    initUI();
    generateInviteCode();
    showToast('欢迎使用');
}

function logout() {
    if (confirm('确定要退出登录吗？')) {
        localStorage.removeItem('emotionLinkPro');
        location.reload();
    }
}

function updateUserDisplay() {
    if (appState.currentUser) {
        document.getElementById('user-name-display').textContent = appState.currentUser.nickname;
        document.getElementById('user-phone-display').textContent = 
            appState.currentUser.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    }
}

function changeAvatar() {
    showToast('头像功能开发中');
}

function updateStatsDisplay() {
    document.getElementById('profile-streak').textContent = appState.stats.streak;
    document.getElementById('profile-sent').textContent = appState.stats.totalSent;
    document.getElementById('profile-binds').textContent = appState.relations.length;
}

// ==========================================
// 绑定系统
// ==========================================

function generateInviteCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    document.getElementById('my-invite-code').textContent = code;
    if (appState.currentUser) {
        appState.currentUser.inviteCode = code;
        saveAppData();
    }
}

function copyInviteCode() {
    const code = document.getElementById('my-invite-code').textContent;
    if (code === '------') {
        showToast('请先生成邀请码');
        return;
    }
    
    navigator.clipboard?.writeText(code).then(() => {
        showToast('已复制');
    }).catch(() => {
        showToast('复制失败');
    });
}

function bindPartner() {
    const code = document.getElementById('partner-code-input').value.trim().toUpperCase();
    const relation = document.querySelector('input[name="relation"]:checked').value;
    
    if (!/^[A-Z0-9]{6}$/.test(code)) {
        showToast('请输入正确的6位邀请码');
        shakeElement(document.getElementById('partner-code-input'));
        return;
    }
    
    const newRelation = {
        id: 'rel_' + Date.now(),
        name: '我的' + RELATION_CONFIG[relation].name,
        type: relation,
        code: code,
        status: null,
        createdAt: new Date().toISOString()
    };
    
    appState.relations.push(newRelation);
    saveAppData();
    
    renderRelationsList();
    showPage('home');
    showToast('绑定成功');
    
    // 模拟对方发送状态
    setTimeout(() => {
        simulateReceiveStatus(newRelation.id);
    }, 2000);
}

function renderRelationsList() {
    const list = document.getElementById('relations-list');
    const empty = document.getElementById('empty-relations');
    const quickActions = document.getElementById('quick-actions');
    
    if (appState.relations.length === 0) {
        empty.style.display = 'block';
        quickActions.style.display = 'none';
        initLucideIcons();
        return;
    }
    
    empty.style.display = 'none';
    quickActions.style.display = 'block';
    
    list.innerHTML = appState.relations.map(rel => {
        const config = RELATION_CONFIG[rel.type];
        const statusText = rel.status ? rel.status.text : '暂无状态';
        
        return `
            <div class="relation-card" onclick="openRelationPanel('${rel.id}')">
                <div class="relation-avatar ${rel.type}">
                    <i data-lucide="${config.icon}"></i>
                </div>
                <div class="relation-info">
                    <div class="relation-name">${rel.name}</div>
                    <div class="relation-status">
                        <span class="status-dot"></span>
                        ${statusText}
                    </div>
                </div>
                <div class="relation-arrow">
                    <i data-lucide="chevron-right"></i>
                </div>
            </div>
        `;
    }).join('');
    
    initLucideIcons();
}

// ==========================================
// 关系详情面板
// ==========================================

function openRelationPanel(relationId) {
    const relation = appState.relations.find(r => r.id === relationId);
    if (!relation) return;
    
    appState.currentRelation = relation;
    
    document.getElementById('panel-relation-name').textContent = relation.name;
    
    const statusContent = document.getElementById('partner-status-content');
    const statusTime = document.getElementById('partner-status-time');
    
    if (relation.status) {
        statusContent.innerHTML = `<span>${relation.status.text}</span>`;
        statusContent.classList.add('has-status');
        statusTime.textContent = formatTime(new Date(relation.status.time));
    } else {
        statusContent.innerHTML = `<i data-lucide="message-circle"></i><span>等待TA的状态...</span>`;
        statusContent.classList.remove('has-status');
        statusTime.textContent = '';
    }
    
    document.getElementById('relation-panel').classList.add('show');
    initLucideIcons();
}

function closeRelationPanel() {
    document.getElementById('relation-panel').classList.remove('show');
    appState.currentRelation = null;
}

function showRelationOptions() {
    if (!appState.currentRelation) return;
    
    if (confirm('确定要解除绑定吗？')) {
        appState.relations = appState.relations.filter(r => r.id !== appState.currentRelation.id);
        saveAppData();
        closeRelationPanel();
        renderRelationsList();
        showToast('已解除绑定');
    }
}

function simulateReceiveStatus(relationId) {
    const relation = appState.relations.find(r => r.id === relationId);
    if (!relation) return;
    
    const allStatus = [...STATUS_LIST.negative, ...STATUS_LIST.positive];
    const randomStatus = allStatus[Math.floor(Math.random() * allStatus.length)];
    
    relation.status = {
        text: randomStatus.text,
        time: new Date().toISOString()
    };
    
    saveAppData();
    renderRelationsList();
    
    if (appState.currentRelation && appState.currentRelation.id === relationId) {
        openRelationPanel(relationId);
    }
}

// ==========================================
// 状态发送
// ==========================================

function renderStatusButtons() {
    const negativeContainer = document.getElementById('negative-status');
    const positiveContainer = document.getElementById('positive-status');
    
    negativeContainer.innerHTML = STATUS_LIST.negative.map(s => `
        <button class="status-btn ${s.color}" onclick="prepareToSend('${s.id}', '${s.text}')">
            <i data-lucide="${s.icon}"></i>
            <span>${s.text}</span>
        </button>
    `).join('');
    
    positiveContainer.innerHTML = STATUS_LIST.positive.map(s => `
        <button class="status-btn ${s.color}" onclick="prepareToSend('${s.id}', '${s.text}')">
            <i data-lucide="${s.icon}"></i>
            <span>${s.text}</span>
        </button>
    `).join('');
    
    initLucideIcons();
}

function renderCustomStatus() {
    const section = document.getElementById('custom-status-section');
    const container = document.getElementById('custom-status');
    
    if (appState.customStatus.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    container.innerHTML = appState.customStatus.map(s => `
        <button class="status-btn ${s.color}" onclick="prepareToSend('custom_${s.id}', '${s.text}')">
            <i data-lucide="tag"></i>
            <span>${s.text}</span>
        </button>
    `).join('');
    
    initLucideIcons();
}

function addCustomStatus() {
    const text = document.getElementById('new-status-text').value.trim();
    const color = document.querySelector('input[name="status-color"]:checked').value;
    
    if (!text) {
        showToast('请输入状态文字');
        return;
    }
    
    appState.customStatus.push({
        id: Date.now().toString(),
        text: text,
        color: color
    });
    
    saveAppData();
    renderCustomStatus();
    hideModal('add-status-modal');
    showToast('已添加');
}

function prepareToSend(statusId, statusText) {
    if (appState.relations.length === 0) {
        showToast('请先绑定关系');
        showPage('bind');
        return;
    }
    
    appState.pendingSend = { id: statusId, text: statusText };
    
    // 如果只有一个关系，直接发送
    if (appState.relations.length === 1) {
        document.getElementById('send-to-name').textContent = appState.relations[0].name;
    } else {
        document.getElementById('send-to-name').textContent = '所有人';
    }
    
    document.getElementById('send-status-text').textContent = statusText;
    showModal('send-modal');
}

function confirmSend() {
    if (!appState.pendingSend) return;
    
    // 更新统计
    appState.stats.totalSent++;
    const today = new Date().toDateString();
    if (appState.stats.lastActiveDate !== today) {
        appState.stats.streak++;
        appState.stats.lastActiveDate = today;
    }
    
    saveAppData();
    updateStatsDisplay();
    
    hideModal('send-modal');
    
    // 显示成功
    showModal('success-modal');
    
    if (typeof confetti !== 'undefined') {
        confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
            colors: ['#4F46E5', '#10B981', '#3B82F6']
        });
    }
    
    setTimeout(() => {
        hideModal('success-modal');
    }, 1500);
    
    appState.pendingSend = null;
}

function quickSend(statusKey) {
    const status = QUICK_STATUS[statusKey];
    if (!status) return;
    prepareToSend(statusKey, status.text);
}

function sendStatus(statusKey) {
    const status = QUICK_STATUS[statusKey];
    if (!status) return;
    
    appState.pendingSend = { id: statusKey, text: status.text };
    document.getElementById('send-to-name').textContent = appState.currentRelation?.name || '对方';
    document.getElementById('send-status-text').textContent = status.text;
    showModal('send-modal');
}

// ==========================================
// 设置
// ==========================================

function toggleNotification() {
    appState.settings.notification = !appState.settings.notification;
    
    document.querySelectorAll('.toggle-switch').forEach(toggle => {
        toggle.classList.toggle('active', appState.settings.notification);
    });
    
    saveAppData();
    showToast(appState.settings.notification ? '已开启通知' : '已关闭通知');
}

// ==========================================
// 工具函数
// ==========================================

function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function shakeElement(el) {
    if (typeof gsap !== 'undefined') {
        gsap.to(el, {
            x: [-10, 10, -10, 10, 0],
            duration: 0.4,
            ease: "power2.inOut"
        });
    }
}

let toastTimer;
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.querySelector('.toast-text').textContent = message;
    toast.classList.add('show');
    
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// ==========================================
// 全局导出
// ==========================================

window.showLoginModal = showLoginModal;
window.showAddStatusModal = showAddStatusModal;
window.showSettingsModal = showSettingsModal;
window.showAbout = showAbout;
window.showPage = showPage;
window.hideModal = hideModal;
window.quickStart = quickStart;
window.logout = logout;
window.changeAvatar = changeAvatar;
window.generateInviteCode = generateInviteCode;
window.copyInviteCode = copyInviteCode;
window.bindPartner = bindPartner;
window.openRelationPanel = openRelationPanel;
window.closeRelationPanel = closeRelationPanel;
window.showRelationOptions = showRelationOptions;
window.prepareToSend = prepareToSend;
window.confirmSend = confirmSend;
window.quickSend = quickSend;
window.sendStatus = sendStatus;
window.addCustomStatus = addCustomStatus;
window.toggleNotification = toggleNotification;
