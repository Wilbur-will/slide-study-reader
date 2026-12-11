# 课页 · 期末复习阅读器

左侧看原课件，右侧读当前页的讲解。翻页时，两边一起切换。

[在线打开阅读器](https://wilbur-will.github.io/slide-study-reader/) · [竖版推广封面](media/study-reader-cover.png)

[![课页期末复习阅读器的双栏阅读界面](public/reader-social.png)](https://wilbur-will.github.io/slide-study-reader/)

### 怎么用

1. 打开网站即可翻阅四页原创模电示例。第 4 页可以调节增益，对照波形与输出门槛。
2. 选 **导入课件**，一次选择整份 PDF 或 PPTX。可以附上 Markdown/TXT 讲解，也可以直接粘贴。旧版 PPT 可先另存为 PDF 或 PPTX。
3. 点 **编辑讲解** 修改当前页。**删除本页讲解** 需要确认，删除范围只限所示页。章末例题也可以单独增删改。
4. 点 **导出复习包**，把下载的 ZIP 发给同学。对方在同一网站选 **导入课件**，选择整个 ZIP。包内也有可直接阅读的 Markdown 讲解。

讲解按实际页序匹配，允许跳页，例如：

```text
第 1 页｜课程导论
这里写第一页的笔记。

第 4 页｜例题
这里写第四页的笔记。

章末例题
题干、步骤与解答。
```

### 保存位置

课件、修改后的讲解和例题保存在当前浏览器的 IndexedDB。网站提供本地阅读和笔记编辑；讲解由读者导入或编写。清除网站数据、更换浏览器或设备前，请先导出复习包备份。公开示例的个人修改也只在本机生效。

### 本地开发

使用 Node.js 24，运行 `npm ci` 和 `npm run dev`。运行 `npm run build` 输出可部署到 GitHub Pages 的静态站点。推送到 main 后自动构建部署。

PDF 使用 PDF.js，PPTX 使用 pptx-renderer。复杂动画和依赖特定字体的版式可能有显示差异，保留排版时可优先导入 PDF。公式使用 KaTeX 渲染。
