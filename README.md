# 个人工作台 · Studio Bento

一个集日常工作展示与个人效率工具于一体的 Bento Grid 个人网站，基于 React 18 + TypeScript + Vite 构建，支持浅色 / 深色双主题与本地数据持久化。

## 核心功能

- 个人名片与实时工作指标（支持在线编辑名片与社交链接）
- 平时工作与作品展示（分类筛选、新增/编辑项目卡片、近期工作动态时间线）
- 防漂移番茄专注钟（自定义时长、任务绑定、标签页倒计时、柔和完成提示音）
- 交互式月历与日程管理（周一起始 42 格月历、当天日程与待办联动）
- 待办清单（优先级、分类、按日期筛选、一键设为专注任务）
- 20 周工作活跃热力图与近 7 天专注统计
- 本地 `localStorage` 存储与一键 JSON 导出/导入备份

## 技术栈

React 18、TypeScript、Vite 5、Vitest、Lucide React、CSS Variables

## 本地运行

```bash
npm install
npm run dev
```

运行测试：

```bash
npm test
```

构建项目：

```bash
npm run build
```
