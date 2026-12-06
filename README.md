# 人类幼崽成长记录

0–3 岁带娃工作台 · 网页版（v2.0.0，2026-12-06）

打开 <https://lizheng123456.github.io/baby-workbuddy/> 即可使用，也可以「添加到主屏幕」当 App 用，断网能开。

## 这里放的是什么

本仓库**只放构建产物**（`index.html` / `assets` / `audio` / `icons` / `sw.js` / `manifest.webmanifest`），由源码项目 `F:\AI_Work_Buddy\Baby` 用 `npm run build` 生成后复制过来。请不要在这个仓库里直接改代码，下次发布会覆盖。

## 功能一览

- **宝宝**：喂养（亲喂左右计时、睡眠/外出计时、瓶喂奶粉）、护理、补剂、生长曲线（WHO P3/P50/P97）、疫苗（40 剂、五联方案、一键补录已过月龄）、运动、辅食、历史、小结。
- **早教**：打卡、里程碑、儿歌、口语、绘本、主题、精细、感统、词汇、指令、故事、音乐；155 句亲子英语 + 31 篇睡前故事带离线音频。
- **宝妈**：今日汇总、产后补剂、分阶段恢复、身体趋势、心情日记；「我的资料」里可设角色（爸爸/妈妈/爷爷/奶奶/姥爷/姥姥），首页问候跟着变。
- **吸奶**：左右计时、暂停续计、日/周统计。
- **设置**：宝宝资料、我的资料、语音、备份（JSON 导入导出 + Excel 全表）、说明。

## 数据

全部存在浏览器 `localStorage`（键名 `cub.db.v2`），没有账号、没有后端、不上传任何内容。换设备或清缓存前，去「设置 → 备份」导出一份 JSON。

注意：**本站和旧版 <https://lizheng123456.github.io/ai-work/> 属于同一个域名**，浏览器会共用 `localStorage`。两版数据结构不同，建议只用其中一个；从旧版切过来前先导出备份。

## 发布方式

GitHub Pages，分支 `main`，目录 `/`（root）。更新时：

```bash
# 在源码项目里
cd F:\AI_Work_Buddy\Baby
npm run build
robocopy dist F:\AI_Work_Buddy\baby-workbuddy /MIR /XD .git   # 同步产物（保留 .git 与 .nojekyll）
```

```bash
cd F:\AI_Work_Buddy\baby-workbuddy
git add -A
git commit -m "更新到 v2.0.x"
git push
```

> `robocopy /MIR` 会镜像删除多余文件，执行前确认路径只指向本部署目录。

<details>
<summary>如果 robocopy 把 <code>.nojekyll</code> 删了</summary>

重建一个空文件：`New-Item .nojekyll -ItemType File -Force`，然后重新提交。

</details>

## 说明

信息架构参考开源项目 [baby-workbench](https://github.com/Jingxuan-WH/baby-workbench)（作者 Jingxuan-WH），功能与内容重新实现。所有内容仅供记录和参考，不构成医疗建议。