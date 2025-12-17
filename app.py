from flask import Flask, render_template, request, jsonify
import requests
import json
import os

app = Flask(__name__)

# 配置 - 建议从环境变量读取敏感信息
OPEN_AI_API_URL = os.getenv('OPEN_AI_API_URL', 'http://langchain4j.dev/demo/openai/v1')  # 示例URL
API_KEY = os.getenv('OPEN_AI_API_KEY', 'demo')  # 请替换为你的真实API密钥

# 定义看板娘的图片资源（可由Python动态管理）
MASCOT_IMAGES = [
    {'id': 'normal', 'path': '/static/images/mascot_normal.png', 'mood': '普通'},
    {'id': 'happy', 'path': '/static/images/mascot_happy.png', 'mood': '开心'}
]


@app.route('/')
def index():
    """首页，展示看板娘"""
    return render_template('mascot.html',
                           mascot_images=MASCOT_IMAGES,
                           initial_image=MASCOT_IMAGES[0]['path'])


@app.route('/api/mascot/images', methods=['GET'])
def get_mascot_images():
    """API：获取看板娘图片列表（可由前端动态获取）"""
    return jsonify({'images': MASCOT_IMAGES})


@app.route('/api/chat', methods=['POST'])
def chat():
    """核心对话API：处理用户提问，返回AI回复"""
    try:
        data = request.json
        user_message = data.get('message', '').strip()

        if not user_message:
            return jsonify({'reply': '我好像没听到你说什么呢...', 'mood': 'normal'})

        # ========== 临时测试：返回固定回复 ==========
        # 先注释掉调用豆包API的代码
        replies = [
            '你好呀！我是小芙~',
            '今天天气不错呢！',
            '点击我可以切换表情哦！',
            '我正在学习中，请多关照！'
        ]
        import random
        reply_text = random.choice(replies)
        new_mood = 'happy' if random.random() > 0.5 else 'normal'
        # ========== 临时测试结束 ==========

        return jsonify({
            'reply': reply_text,
            'mood': new_mood,
            'timestamp': '2025-12-17T21:30:00'  # 随便写个时间
        })

    except Exception as e:
        print(f'处理对话时出错: {e}')
        return jsonify({'reply': '哎呀，我的小脑袋突然卡住了...', 'mood': 'normal'})


@app.route('/api/mascot/click', methods=['POST'])
def handle_mascot_click():
    """专门处理看板娘被点击的事件（可选）"""
    data = request.json
    click_type = data.get('type', 'simple')  # 可区分单击、双击等

    # 这里可以添加点击后的特殊逻辑
    # 比如：记录点击次数、触发特殊回复等

    responses = {
        'simple': ['喵~', '在呢在呢！', '找我玩吗？', '戳我干嘛呀~'],
        'double': ['别戳啦，好痒！', '再戳我要生气啦！', '嘿嘿，真好玩']
    }

    import random
    reply = random.choice(responses.get(click_type, responses['simple']))

    return jsonify({
        'action': 'speak',
        'message': reply,
        'mood': 'happy' if '生气' not in reply else 'normal'
    })


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)