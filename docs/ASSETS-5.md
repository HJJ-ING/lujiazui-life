# 5.0 美术、动作与录制说明

## 角色

基础几何、形态数据、默认骨骼与权重来自 [MakeHuman Community 数据目录](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data)，参见 [MakeHuman 资产授权](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md)。另使用 [MakeHuman CC0 系统资产包](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)的成年男女肤色、眼睛、眉毛、发型、西装及鞋履。相关资源包括 young_asian_male、young_asian_female、low-poly eyes、eyebrow001 / 003、short01 / 04、bob01、ponytail01、male / female elegantsuit01 和 shoes04。

游戏使用经重定姿、筛选、重绑与压缩的模型，男女各有 38 个骨骼节点，几何与权重保存在 src/scene/rigAsset.js。底层皮肤仅保留服装外的可见区域。人物通过相位、步幅、上身反转、手臂两段关节求解和手指弯曲控制。水壶、袋子、书、筷子和餐具均为游戏内建的几何道具。裁缝店的陈列模特沿用早期模型。人物有共用的脸型和动作，手指、脚底和道具接触采用近似计算，存在穿插和滑步的可能。

## 外景和材质

以下环境素材遵循 [Poly Haven CC0 许可](https://polyhaven.com/license)，离线包内保存了压缩版本。

- [Shanghai Riverside](https://polyhaven.com/a/shanghai_riverside)　Alex Radosnov，白天滨江远景。
- [Shanghai Bund](https://polyhaven.com/a/shanghai_bund)　Greg Zaal，夜晚城市光照参考及全景。
- [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)　Greg Zaal 和 Jarod Guest，云层。
- [Poly Wool Herringbone](https://polyhaven.com/a/poly_wool_herringbone)　Rico Cilliers，西装布面和部分家居软装。

城市立面、车辆与江岸为三维建模。玻璃、江面按材质法线和观察角度采样全景，倒影不会逐一反映身边的车辆和人物。对岸天际线与云层属于远景。街区比例、商铺、证券公司及各楼层均为游戏设计，不能作真实导航。早期贴图和声音另见[场景与业务参考](场景与业务参考.md)及[声音制作表](声音制作表.md)。

## 预览片段

5.0实机片段.mp4 使用离线游戏的实际渲染帧，以固定时间步长、隐藏界面和分段定位的方式录制，24 帧每秒。片段切换地点时通过测试档定位，未连续录下通勤过程。配乐剪自游戏内的《梧桐初晴》，没有混入各场景音效。这段视频用来展示动作和构图，无法用于比较不同设备的实时帧率。钢琴音样取自 Alexander Holm 的 [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander/)，按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 授权，经移调、剪辑、滤波、编曲和混音。
