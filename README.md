# AI 视觉对话助手 (AI Vision Chat Assistant)

一款基于 Next.js 的 AI 视觉对话 Web 应用。用户可以通过摄像头和麦克风与 AI 进行多模态对话。

支持三种运行模式：
- **Mock 模式**：无需 API Key，本地模拟回答，适合课堂演示和调试
- **API 模式 (Qwen-VL)**：接入阿里云百炼通义千问视觉模型，支持摄像头截图分析
- **API 模式 (DeepSeek)**：文本对话，图片自动降级为文字提示

---

## 如何启动

```bash
cd ai-vision-chat
npm install        # 首次运行前安装依赖
npm run dev        # 启动开发服务器
```

打开浏览器访问 `[https://ai-vision-chat-gamma.vercel.app/]`

##网盘演示链接
链接：https://pan.quark.cn/s/d795bfc66d4c

---

## Mock 模式（默认）

Mock 模式不需要任何配置，直接运行即可使用。

```bash
npm run dev
```

页面默认即为 Mock 模式，状态栏显示 "Mock 模式 (无 API 消耗)"。

---

## API 模式 — 阿里云百炼 Qwen-VL（推荐）

### 配置方法

1. 复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

2. 编辑 `.env.local`：

```env
AI_PROVIDER=qwen
AI_MODEL=qwen-vl-plus
AI_API_KEY=sk-your-qwen-api-key
AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

3. 重启开发服务器：

```bash
npm run dev
```

4. 页面中点击模式切换按钮 → "API 模式"

### Qwen-VL 特性

- 支持多模态视觉输入（摄像头截图 → 模型分析）
- 页面显示：Provider: 阿里云通义千问 / Model: qwen-vl-plus
- 使用截图时显示 "已使用摄像头截图进行视觉分析"
- 未使用截图时显示 "本次未使用视觉输入"

---

## API 模式 — 其他服务商

| 服务商 | AI_PROVIDER | AI_BASE_URL | 视觉支持 |
|---|---|---|---|
| 阿里云百炼 | `qwen` | `https://dashscope.aliyuncs.com/compatible-mode/v1` | ✅ |
| OpenAI | `openai` | (默认 `https://api.openai.com/v1`) | ✅ |
| DeepSeek | `deepseek` | `https://api.deepseek.com/v1` | ❌ (自动降级) |

---

## 已实现功能

### 第一阶段：Mock Demo
- 摄像头实时预览与开关控制
- Web Speech API 语音识别（中文）
- Mock AI 回答
- 多轮对话记录与清空
- 语音播报 + 自动朗读

### 第二阶段：真实 API 接入
- Mock / API 模式一键切换
- API Key 通过 `.env.local` 配置，不暴露到浏览器
- Next.js API Route 代理 AI 请求
- 多模态输入：摄像头截图 + 用户问题 + 对话上下文
- 截图自动压缩（768px, JPEG 0.7）
- 上下文限制最近 4 轮
- 发送中禁用按钮，防重复请求
- API 失败时保留用户输入

### 第三阶段：多 Provider 支持
- Qwen-VL 视觉模型（阿里云百炼）
- DeepSeek 文本模型
- OpenAI 兼容接口
- Provider / Model / VisionUsed 状态显示
- 图片自动降级（模型不支持视觉时切纯文本）

---

## 项目结构

```
src/
  app/
    page.tsx                 # 主页面
    layout.tsx               # 根布局
    globals.css              # 全局样式
    api/chat/route.ts        # 服务端 API Route（代理 AI 请求）
  components/
    CameraPanel.tsx          # 摄像头面板
    VoiceInput.tsx           # 语音输入组件
    ChatPanel.tsx            # 对话记录面板（含视觉标签）
    ControlPanel.tsx         # 状态栏 + 模式切换 + Provider 信息
  lib/
    aiClient.ts              # 统一 AI 客户端（mock / real 调度）
    imageUtils.ts            # 截图与压缩工具
    speechUtils.ts           # 语音识别/合成工具
    mockAI.ts                # Mock AI 回答生成
    costControl.ts           # 成本控制配置
  types/
    chat.ts                  # 类型定义
    speech.d.ts              # Web Speech API 类型声明
```

---

## 如何测试视觉能力

1. 在 `.env.local` 中配置 Qwen-VL（见上方配置示例）
2. `npm run dev` 启动项目
3. 打开浏览器，点击"开启摄像头"授权
4. 点击页面顶部按钮切换到"API 模式"
5. 输入问题（如"你看到了什么？"），点击"发送问题"
6. 观察页面：
   - 状态栏显示 `Provider: 阿里云通义千问` / `Model: qwen-vl-plus`
   - visionUsed 标签显示 "已使用摄像头截图进行视觉分析"
   - AI 回复中描述了摄像头画面内容
   - 对话框内 AI 消息下方有 "视觉分析" + "通义千问" 标签

---

## 隐私说明

- 只有用户主动点击"发送问题"时才会截取当前摄像头画面
- 不会在后台持续录制或上传视频流
- Mock 模式下数据完全不离开浏览器
- API Key 保存在服务端 `.env.local`，浏览器完全不可见

---

## 已知限制

- Web Speech API 在不同浏览器中兼容性不一致（Safari 较好，Firefox 不支持语音识别）
- 截图方式只能分析单帧画面，无法理解连续动作
- Qwen-VL 视觉效果依赖模型能力，复杂场景可能识别不准
- API 模式需要有效 Key 和额度
- DeepSeek 不支持真实视觉理解，图片会自动降级为文字模式
- 当前不支持流式（streaming）输出

---

## 注意事项

- **API Key 不要提交到 Git**：`.env.local` 已在 `.gitignore` 中排除
- **API 模式会产生调用成本**：每次请求消耗 AI 模型 token 额度
- **浏览器语音识别兼容性有限**：部分浏览器不支持 Web Speech API
- **摄像头和麦克风需要安全环境**：`getUserMedia` 仅在 `localhost` 和 HTTPS 下可用
- **截图压缩**：768px 宽、JPEG 质量 0.7，平衡清晰度与成本
- **不要提交 `.env.local`**：已在 `.gitignore` 中配置 `.env*` 规则
