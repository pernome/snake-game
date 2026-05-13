# Tasks
- [x] Task 1: 搭建前后端基础骨架
  - [x] SubTask 1.1: 确认项目运行方式，建立前端游戏页面和后端服务入口
  - [x] SubTask 1.2: 接通前后端通信链路，预留成绩提交与排行榜查询接口
  - [x] SubTask 1.3: 确保本地开发环境能同时启动并访问前后端

- [x] Task 2: 实现贪吃蛇核心玩法
  - [x] SubTask 2.1: 实现蛇移动、方向控制、食物生成和碰撞检测
  - [x] SubTask 2.2: 实现开始、结束、分数累计和重来机制
  - [x] SubTask 2.3: 在界面上实时展示当前分数和游戏状态

- [x] Task 3: 实现成绩本地持久化
  - [x] SubTask 3.1: 配置本地数据库并建立成绩表或等价存储结构
  - [x] SubTask 3.2: 实现保存成绩接口，在每局结束时写入分数
  - [x] SubTask 3.3: 处理保存失败场景并返回前端可识别的错误结果

- [x] Task 4: 实现排行榜展示与入口
  - [x] SubTask 4.1: 实现排行榜查询接口，按分数从高到低返回历史成绩
  - [x] SubTask 4.2: 在游戏页面添加排行榜入口
  - [x] SubTask 4.3: 实现排行榜页面或区域，展示历史高分列表与必要的空态提示

- [x] Task 5: 联调与验证
  - [x] SubTask 5.1: 验证完整游戏流程，从开始到结束再到重来均可正常运行
  - [x] SubTask 5.2: 验证成绩可写入本地数据库并在排行榜中正确显示
  - [x] SubTask 5.3: 补充必要的测试或手工验证说明，确保关键功能可复现

- [x] Task 6: 修正验收缺口
  - [x] SubTask 6.1: 修正成绩保存失败提示被排行榜刷新覆盖的问题
  - [x] SubTask 6.2: 补充项目内联调说明，明确安装、启动、验证和数据文件位置

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 3]
- [Task 5] depends on [Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 2, Task 3, Task 4]
