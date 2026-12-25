# PixelFX 音效移植

来源：[winkidney/pixelfx-godot](https://github.com/winkidney/pixelfx-godot)，提交 `88eeaaf`；原始音频位于 `godot-particle/addons/pixelfx_particles/sfx`，生成器位于 `godot-particle/port/sfx`。保留上游 [MIT LICENSE](LICENSE) 和 [NOTICE](NOTICE.md)。

- `sfx/index.json`：244 个效果的索引，179 个有声，其余有静音原因。`sound=true` 时，路径为 `sfx/<效果ID>/full.ogg` 和 `sfx/<效果ID>/<phase>.ogg`。共 772 个 OGG，保持上游字节不变。
- 游戏可按绝对路径读取 OGG；此副本不含 Godot `.import`，循环播放需由调用方依据 `loop` 字段或 `loop` 阶段自行设置。若日后复制进 Godot 项目并采用常规资源加载，需由 Godot 自行导入并配置循环。
- `generator/`：上游合成器及分类；`meta.json`：效果时序元数据；`references/sound.md`：上游制作规则。原 `generator/README.md` 是上游文档，路径和 `pfxp` 调用针对上游项目，运行本移植版请用下述命令。
- `generated/`：生成工作文件及输出，可用于试听；不会修改 `sfx/`。生成器不再删除旧阶段文件，索引是当前生成结果的权威清单；需要干净结果时使用新的 `generated/` 子目录。`--out` 限定在该目录内。原视频预览依赖上游粒子帧，本移植不包含这些帧。

Windows PowerShell，Python 环境需安装 NumPy，OGG 生成需要 PATH 中可用的 ffmpeg（libvorbis）：

```powershell
$py = "$HOME/.venvs/marble-legion-audio/Scripts/python.exe"
& $py D:/GameDev/pixelfx/audio/generator/make.py melee/sword-slash --format ogg --out D:/GameDev/pixelfx/audio/generated/ogg
& $py D:/GameDev/pixelfx/audio/generator/make.py melee/sword-slash --format wav --out D:/GameDev/pixelfx/audio/generated/wav
```

省略 ID 可生成全部效果；也可传分类。默认导出 `generated/export`，中间 WAV 和 manifest 在 `generated/work`。重复运行可能覆盖相同生成文件，但不会清除其他文件或覆盖原库。

验证：上述两条命令均成功，分别生成 4 个文件；`full.ogg` 为 Vorbis 44.1 kHz 双声道，`full.wav` 为 PCM 16-bit 44.1 kHz 双声道。索引的全部 772 个音频路径均存在，没有多余 OGG；所有 OGG 和 index 共 773 文件的 SHA-256 与上游副本一致。未运行 Godot，也未试听或验证与画面的同步。
