# Developer React Scaffold

## 图片资源体积

`src/` 和 `public/` 中的单个 PNG、JPEG、WebP、AVIF、GIF 或 SVG 图片不得超过 512 KiB。完整质量门禁会自动检查图片体积：

```bash
npm run check
```

需要单独检查时执行：

```bash
npm run assets:check
```

发现超标图片后，可一次性压缩全部超标资源：

```bash
npm run assets:compress
```

也可以只处理指定图片：

```bash
npm run assets:compress -- src/assets/example.png
```

压缩器会在合理质量范围内逐步调整编码质量和图片尺寸，并把输出控制在 500 KiB 以内。批量处理时会先生成所有候选结果；任一图片无法安全达到要求时，不会覆盖其他图片。成功压缩后还会重新执行全局图片体积检查。

超大 SVG 不会被自动栅格化，请手动清理其中的嵌入图片或冗余节点。复杂动画 GIF 如果无法在合理质量范围内达标，需要减少动画时长、帧数或转换为更适合 Web 的格式。
