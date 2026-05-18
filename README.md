# 客服在线聊天系统

一个基于 React + TypeScript + WebSocket 的客服在线回复系统，支持用户与客服实时聊天、管理后台、客服分配、排队、转接、评价等功能。

## 功能特性

- **实时聊天**：基于 WebSocket 实现用户与客服实时消息收发
- **管理后台**：客服管理、会话记录、快捷回复、系统设置
- **客服分配**：支持自动随机分配和手动分配模式
- **排队机制**：客服不足时自动进入排队队列
- **会话转接**：客服之间可发起转接请求（需对方接受）
- **客服状态**：支持在线/离线/忙碌三种状态切换
- **评价系统**：客服可邀请用户评价，用户可提交评分和评论
- **双端页面**：用户端和客服端独立页面

## 技术栈

- React 18
- TypeScript 5
- React Router 6
- Tailwind CSS
- Vite
- WebSocket（模拟实现）

## 项目结构

```
src/
├── components/
│   ├── chat/          # 聊天相关组件
│   └── common/        # 通用组件
├── contexts/          # React Context 状态管理
├── pages/             # 页面组件
├── services/          # 业务逻辑服务
├── types/             # TypeScript 类型定义
└── utils/             # 工具函数
```

## 可扩展功能模块

以下功能模块可独立开发，与现有功能无依赖关系：

### 1. 智能客服机器人模块
- **功能描述**：基于关键词匹配或简单决策树的自动回复机器人
- **交互功能**：
  - 后台配置机器人回复规则和关键词
  - 用户可选择转人工或继续与机器人对话
  - 机器人无法回答时自动提醒并转人工
- **技术实现**：在 `services` 中添加 `botService.ts`，在 `ChatContext` 中集成机器人回复逻辑

### 2. 聊天记录导出模块
- **功能描述**：将会话记录导出为多种格式（PDF、Word、JSON）
- **交互功能**：
  - 管理后台支持按时间范围、客服、用户筛选后导出
  - 客服端可导出当前会话记录
  - 支持批量导出多个会话
- **技术实现**：添加 `exportService.ts`，使用客户端生成文件技术（如 jsPDF、FileSaver）

### 3. 客服工作统计模块
- **功能描述**：统计客服的工作量、响应时间、满意度等数据
- **交互功能**：
  - 后台展示客服工作报表（日/周/月）
  - 图表展示会话量、平均响应时长、解决率
  - 支持数据筛选和对比
- **技术实现**：添加 `analyticsService.ts`，集成图表库（如 Chart.js、Recharts）

### 4. 消息撤回与编辑模块
- **功能描述**：允许用户在限定时间内撤回或编辑已发送消息
- **交互功能**：
  - 消息右键菜单显示撤回/编辑选项
  - 撤回消息显示"消息已撤回"提示
  - 编辑消息保留编辑历史标记
- **技术实现**：扩展 `Message` 类型，添加 `isRecalled`、`editedAt` 字段，修改 `chatService.ts`

### 5. 富文本消息模块
- **功能描述**：支持发送图片、表情、文件等富媒体消息
- **交互功能**：
  - 消息输入框支持表情选择器
  - 支持拖拽上传图片和文件
  - 图片消息支持点击查看大图
  - 文件消息显示文件名和大小，支持下载
- **技术实现**：扩展 `MessageType` 类型，添加 `FileUploader` 组件，使用 Base64 或 Blob URL 实现本地文件预览

### 6. 会话标签与分类模块
- **功能描述**：为会话添加标签和分类，便于后续检索和分析
- **交互功能**：
  - 客服端可为会话添加多个标签
  - 后台支持按标签筛选会话
  - 预置常见标签（如"售后问题"、"产品咨询"、"投诉建议"）
- **技术实现**：添加 `Tag` 类型和 `tagService.ts`，在 `Conversation` 中添加 `tags` 字段

## 可迭代功能模块

以下功能可在现有基础上迭代优化：

### 1. 消息已读回执优化
- **当前状态**：基础的消息发送和接收
- **迭代方向**：
  - 添加消息已读/未读状态标记
  - 显示对方"正在输入..."状态
  - 显示消息发送时间精确到秒
  - 支持消息气泡显示对方头像

### 2. 快捷回复智能推荐
- **当前状态**：固定快捷回复列表
- **迭代方向**：
  - 根据用户输入内容智能推荐快捷回复
  - 支持快捷回复搜索和模糊匹配
  - 统计快捷回复使用频率，自动排序
  - 支持快捷回复分组和收藏

### 3. 客服排班与调度
- **当前状态**：客服手动切换状态
- **迭代方向**：
  - 后台设置客服工作时间段
  - 非工作时间自动提示用户并记录留言
  - 根据客服工作负载智能分配会话
  - 支持客服设置最大并发会话数

### 4. 用户访客画像
- **当前状态**：基础的用户昵称和头像
- **迭代方向**：
  - 记录用户访问来源、浏览器信息
  - 显示用户历史会话记录
  - 为用户打标签（如新用户、VIP用户）
  - 显示用户当前浏览页面（需前端埋点）

### 5. 多语言国际化支持
- **当前状态**：中文界面
- **迭代方向**：
  - 支持中英文界面切换
  - 提取所有文案到语言包
  - 支持客服和用户各自设置语言偏好
  - 消息时间根据时区显示

## 代码理解与工程化建议

### 建议一：服务层重构与依赖注入

**当前问题**：
- 服务层使用单例模式直接导出实例，难以进行单元测试
- 服务之间存在隐式依赖（如 `chatService` 依赖 `dataStore`）
- 无法方便地替换实现（如将内存存储替换为真实 API）

**重构方案**：

1. **定义服务接口**
```typescript
// services/interfaces/IChatService.ts
export interface IChatService {
  createConversation(user: User, agent: Agent): Promise<Conversation>;
  sendMessage(conversationId: string, message: Message): Promise<void>;
  getMessages(conversationId: string): Message[];
  // ... 其他方法
}
```

2. **实现依赖注入容器**
```typescript
// services/ServiceContainer.ts
class ServiceContainer {
  private services = new Map<string, any>();
  
  register<T>(token: string, implementation: T): void {
    this.services.set(token, implementation);
  }
  
  resolve<T>(token: string): T {
    const service = this.services.get(token);
    if (!service) throw new Error(`Service ${token} not registered`);
    return service;
  }
}

export const container = new ServiceContainer();
```

3. **使用 Context 提供服务实例**
```typescript
// contexts/ServiceContext.tsx
export const ServiceProvider: React.FC = ({ children }) => {
  // 可以在这里根据环境切换实现
  const chatService = useMemo(() => new ChatService(), []);
  
  return (
    <ServiceContext.Provider value={{ chatService }}>
      {children}
    </ServiceContext.Provider>
  );
};
```

**好处**：
- 便于单元测试：可以轻松注入 Mock 服务
- 支持多环境：开发环境使用内存存储，生产环境使用 API
- 降低耦合：服务之间通过接口交互

### 建议二：建立完整的测试体系

**当前问题**：
- 项目缺少测试代码
- 核心业务逻辑（如分配算法、排队机制）缺乏验证
- UI 组件行为需要手动测试

**测试方案**：

1. **单元测试（Jest + React Testing Library）**
```typescript
// services/__tests__/assignmentService.test.ts
import { AssignmentService } from '../assignmentService';

describe('AssignmentService', () => {
  let service: AssignmentService;
  
  beforeEach(() => {
    service = new AssignmentService();
  });
  
  test('should assign user to available agent with lowest load', async () => {
    // 准备测试数据
    const agents = [
      { id: '1', status: 'online', currentConversations: 2, maxConversations: 5 },
      { id: '2', status: 'online', currentConversations: 1, maxConversations: 5 }
    ];
    
    // 执行
    const result = await service.assignUserToAgent(user);
    
    // 验证
    expect(result.agentId).toBe('2');
  });
  
  test('should queue user when no agent available', async () => {
    // 测试排队逻辑
  });
});
```

2. **组件测试**
```typescript
// components/chat/__tests__/MessageBubble.test.tsx
import { render, screen } from '@testing-library/react';
import { MessageBubble } from '../MessageBubble';

describe('MessageBubble', () => {
  test('should display message content', () => {
    render(<MessageBubble content="Hello" senderType="user" />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
  
  test('should apply different styles for user and agent messages', () => {
    const { rerender } = render(<MessageBubble content="Test" senderType="user" />);
    expect(screen.getByText('Test')).toHaveClass('bg-primary');
    
    rerender(<MessageBubble content="Test" senderType="agent" />);
    expect(screen.getByText('Test')).toHaveClass('bg-white');
  });
});
```

3. **E2E 测试（Playwright）**
```typescript
// e2e/chat.spec.ts
import { test, expect } from '@playwright/test';

test('user can start chat and send message', async ({ page }) => {
  await page.goto('/');
  
  // 用户登录
  await page.fill('[name="username"]', 'TestUser');
  await page.click('button:has-text("开始对话")');
  
  // 发送消息
  await page.fill('[placeholder="输入消息..."]', 'Hello');
  await page.click('button:has-text("发送")');
  
  // 验证消息显示
  await expect(page.locator('.message-bubble')).toContainText('Hello');
});
```

4. **测试覆盖率要求**
- 核心业务逻辑（services）：覆盖率 >= 80%
- 公共组件（components/common）：覆盖率 >= 70%
- 关键用户流程：必须有 E2E 测试覆盖

**实施步骤**：
1. 添加测试依赖：`jest`、`@testing-library/react`、`playwright`
2. 配置测试环境和脚本
3. 为核心服务编写单元测试
4. 为公共组件编写组件测试
5. 为关键流程编写 E2E 测试
6. 在 CI/CD 中集成测试执行

## 安装与运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

## 登录账号

- **用户端**：输入任意昵称即可开始对话
- **客服端**：使用预置客服账号登录（agent1、agent2、agent3）
- **管理后台**：使用管理员账号登录

## 许可证

MIT
