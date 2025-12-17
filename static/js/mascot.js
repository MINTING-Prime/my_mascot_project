// 等待页面完全加载
document.addEventListener('DOMContentLoaded', function() {
    // 获取关键DOM元素
    const mascotImage = document.getElementById('mascotImage');
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const bubbleContent = document.getElementById('bubbleContent');
    const currentMoodEl = document.getElementById('currentMood');
    const quickButtons = document.querySelectorAll('.quick-btn');
    const clearButton = document.getElementById('clearButton');
    
    // 从img标签的data属性中获取图片数据
    const mascotImages = JSON.parse(mascotImage.dataset.images);
    let currentMood = mascotImage.dataset.currentMood;
    
    // 1. 图片点击切换功能
    mascotImage.addEventListener('click', function(event) {
        // 阻止事件冒泡（如果不需要可以去掉）
        event.stopPropagation();
        
        // 切换到下一个情绪状态
        const moods = ['normal', 'happy'];
        const currentIndex = moods.indexOf(currentMood);
        const nextIndex = (currentIndex + 1) % moods.length;
        currentMood = moods[nextIndex];
        
        // 更新图片
        const targetImage = mascotImages.find(img => img.id === currentMood);
        if (targetImage) {
            // 添加淡出效果
            this.style.opacity = 0;
            
            setTimeout(() => {
                this.src = targetImage.path;
                this.style.opacity = 1;
                
                // 更新心情显示
                updateMoodDisplay(targetImage.mood);
                
                // 可选：切换图片时发送点击事件到后端
                sendClickEvent('simple');
                
            }, 200); // 与CSS过渡时间匹配
        }
    });
    
    // 2. 发送消息函数
    function sendMessage(message) {
        if (!message.trim()) return;
        
        // 显示"正在思考"状态
        showThinking(true);
        
        // 准备发送的数据
        const requestData = {
            message: message,
            mood: currentMood
        };
        
        // 调用后端的对话API
        fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        })
        .then(response => response.json())
        .then(data => {
            // 隐藏"正在思考"
            showThinking(false);
            
            // 显示AI回复
            showReply(data.reply);
            
            // 如果AI建议了新的情绪，则更新图片
            if (data.mood && data.mood !== currentMood) {
                changeMood(data.mood);
            }
            
            // 添加到对话历史
            addToChatHistory('user', message);
            addToChatHistory('bot', data.reply);
        })
        .catch(error => {
            console.error('发送消息失败:', error);
            showThinking(false);
            showReply('哎呀，连接好像出问题了...');
        });
        
        // 清空输入框
        chatInput.value = '';
    }
    
    // 3. 辅助函数
    function showThinking(show) {
        bubbleContent.textContent = show ? '小芙正在思考...' : '';
        if (show) {
            bubbleContent.parentElement.classList.add('thinking');
        } else {
            bubbleContent.parentElement.classList.remove('thinking');
        }
    }
    
    function showReply(text) {
        bubbleContent.textContent = text;
        // 气泡显示动画
        const bubble = bubbleContent.parentElement;
        bubble.classList.add('new-message');
        setTimeout(() => bubble.classList.remove('new-message'), 300);
    }
    
    function changeMood(targetMood) {
        const targetImage = mascotImages.find(img => img.id === targetMood);
        if (targetImage && targetMood !== currentMood) {
            currentMood = targetMood;
            mascotImage.dataset.currentMood = targetMood;
            
            // 平滑切换图片
            mascotImage.style.opacity = 0;
            setTimeout(() => {
                mascotImage.src = targetImage.path;
                mascotImage.style.opacity = 1;
                updateMoodDisplay(targetImage.mood);
            }, 200);
        }
    }
    
    function updateMoodDisplay(moodText) {
        const moodEmoji = currentMood === 'happy' ? '😊' : '😐';
        currentMoodEl.textContent = `${moodEmoji} ${moodText}`;
    }
    
    function addToChatHistory(role, content) {
        const history = document.getElementById('chatHistory');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${role}-message`;
        messageDiv.textContent = `${role === 'user' ? '你' : '小芙'}: ${content}`;
        history.appendChild(messageDiv);
        history.scrollTop = history.scrollHeight; // 滚动到底部
    }
    
    function sendClickEvent(clickType) {
        // 可选：将点击事件发送到后端记录
        fetch('/api/mascot/click', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({type: clickType})
        });
    }
    
    // 4. 事件监听器绑定
    sendButton.addEventListener('click', () => {
        sendMessage(chatInput.value);
    });
    
    chatInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            sendMessage(chatInput.value);
        }
    });
    
    quickButtons.forEach(button => {
        button.addEventListener('click', () => {
            const message = button.dataset.msg;
            sendMessage(message);
        });
    });
    
    clearButton.addEventListener('click', () => {
        document.getElementById('chatHistory').innerHTML = '';
    });
    
    // 5. 初始化
    updateMoodDisplay(mascotImages.find(img => img.id === currentMood).mood);
    
    // 可选：页面加载时自动问候
    setTimeout(() => {
        showReply('欢迎欢迎！我准备好啦，随时可以和我聊天哦~');
    }, 1000);
});