# 校园轻集市

## 1. 项目简介

"校园轻集市"是一个面向高校校园生活场景的 PC 端 Web App，主要支持二手交易、失物招领、拼单搭子、跑腿委托等功能。项目采用 Vue 3 工程化开发，使用 JSON Server 模拟后端接口，覆盖了从页面骨架搭建到交互优化的完整前端开发流程。

## 2. 技术栈

- **前端框架**: Vue 3（Composition API）
- **构建工具**: Vite
- **类型系统**: TypeScript
- **路由管理**: Vue Router
- **状态管理**: Pinia
- **HTTP 请求**: Axios
- **Mock 服务**: JSON Server
- **代码规范**: ESLint + Oxlint

## 3. 核心功能

- 首页与导航 — 服务分类入口，平台公告
- 二手交易 — 商品列表、搜索筛选、收藏、详情页
- 失物招领 — 失物/招领列表、搜索筛选、详情页
- 拼单搭子 — 拼单列表、搜索筛选、详情页
- 跑腿委托 — 委托列表、搜索筛选、详情页
- 信息发布 — 支持四类业务信息发布，表单校验
- 用户中心 — 用户资料展示、收藏管理
- 消息中心 — 消息通知列表
- 状态反馈 — 加载中、空状态、错误状态、搜索无结果
- 交互优化 — 收藏切换、搜索防抖、重试加载

## 4. 项目运行

### 安装依赖

```bash
npm install
```

### 启动 Mock 服务

```bash
npm run mock
```

### 启动前端项目

```bash
npm run dev
```

浏览器访问 `http://localhost:5173`

### 构建项目

```bash
npm run build
```

## 5. 项目目录说明

```
campus-market-seed
├── db.json                  # Mock 数据（JSON Server）
├── src/
│   ├── api/                 # 接口请求模块（http, trade, lostFound, groupBuy, errand, comment）
│   ├── components/          # 公共组件（AppHeader, AppLayout, AppNav, ItemCard, EmptyState,
│   │                          FormField, LoadingState, ErrorState, SearchBar）
│   ├── router/              # Vue Router 路由配置
│   ├── stores/              # Pinia 状态管理（user, favorite, app）
│   ├── types/               # TypeScript 类型定义
│   ├── utils/               # 工具函数（format）
│   ├── views/               # 页面组件（Home, Trade, LostFound, GroupBuy, Errand,
│   │                          Publish, Message, UserCenter, 各业务详情页）
│   ├── App.vue              # 根组件
│   └── main.ts              # 应用入口
├── docs/
│   ├── ai/                  # AI 协作记录
│   ├── evidence/            # Day1—Day7 每日证据卡
│   └── guide/               # 环境配置与快速开始指南
├── scripts/                 # 数据脚本
├── CHECK_REPORT.md          # 检测报告
└── package.json
```

## 6. 每日开发记录

| 阶段 | 内容 |
|------|------|
| Day1 | 项目启动与业务梳理 — 环境配置、页面清单、业务分析 |
| Day2 | 页面骨架与路由导航 — 页面文件、路由配置、公共布局组件 |
| Day3 | Mock 数据建模与列表渲染 — JSON Server、API 封装、列表页面 |
| Day4 | 发布表单与数据新增 — 表单校验、数据提交、类型切换 |
| Day5 | 状态管理与用户中心 — Pinia Store、收藏功能、用户资料 |
| Day6 | 交互优化与体验完善 — 加载/空/错误状态、搜索防抖、状态机 |
| Day7 | 综合验收与项目展示 — 功能走查、构建检查、文档归档、AI 复盘 |

## 7. AI 协作说明

本项目在开发过程中使用 AI Coding 工具（Claude Code）辅助完成页面骨架、Mock 数据、接口封装、表单设计、状态管理和交互优化。

开发者对 AI 生成内容进行了人工审查、修改和取舍，具体过程记录在 `docs/evidence/` 和 `docs/ai/AI_Collaboration_Card.md` 中。

AI 在本项目中承担了"代码生成助手"的角色，而架构决策、业务判断、功能取舍和技术方向始终由开发者主导。
