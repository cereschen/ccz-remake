import UIScene from './UIScene';
import UserDefault from './UserDefault';
import Instance from './Instance';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class Battle extends UIScene {
    constructor() {
        super(...arguments);
        this.battleLayer = null;
        this.battleInitLayer = null;
        this.miniMapLayer = null;
        this.noticeInfoLayer = null;
        this.mask = [];
        this.state_texture = [];
    }
    onCreate(data) {
        this._battleLayer = this.addLayer(Battle.LAYER.BattleLayer, data);
        this.addEventListener('SAVE_GAME', (data1) => {
            var idx = data1.idx;
            var data = {};
            this._battleLayer.save(data);
            var data2 = {};
            Model.instance().save(data2);
            data.model = data2;
            var str = JSON.stringify(data);
            UserDefault.getInstance().setStringForKey('save' + idx, str);
            data1.func && data1.func();
        });
        this.addEventListener('SHOW_CHARACTER_LIST', () => {
            var units1 = this._battleLayer.filterUnits(1187);
            var units2 = this._battleLayer.filterUnits(1196);
            this.addLayer(Instance.LAYER.ForcesListLayer, {
                ms: units1,
                es: units2,
                flag: 1,
            });
        });
    }
    getResource(path) {
        if (path == Battle.LAYER.BattleLayer[1]) return this.battleLayer;
        if (path == Battle.LAYER.BattleInitLayer[1]) return this.battleInitLayer;
        if (path == Battle.LAYER.MiniMapLayer[1]) return this.miniMapLayer;
        if (path == Battle.LAYER.NoticeInfoLayer[1]) return this.noticeInfoLayer;
    }
    static LAYER = {
        BattleLayer: [1, 'Battle/scene/BattleLayer'],
        BattleInitLayer: [2, 'Battle/scene/BattleInitLayer'],
        TerrainInfoLayer: [3, 'Battle/scene/TerrainInfoLayer'],
        BattleUnitInfoLayer: [4, 'Battle/scene/BattleUnitInfoLayer'],
        CommandLayer: [5, 'Battle/scene/CommandLayer'],
        MineUnitInfoLayer: [6, 'Battle/scene/MineUnitInfoLayer'],
        OtherUnitInfoLayer: [7, 'Battle/scene/OtherUnitInfoLayer'],
        SayLayer: [8, 'Battle/scene/SayLayer'],
        WinConditionsLayer: [9, 'Battle/scene/WinConditionsLayer'],
        RoundLayer: [10, 'Battle/scene/RoundLayer'],
        MenuLayer: [14, 'Battle/scene/MenuLayer'],
        MagickListLayer: [15, 'Battle/scene/MagickListLayer'],
        FightLayer: [16, 'Battle/scene/FightLayer'],
        UsePropertyLayer: [17, 'Battle/scene/UsePropertyLayer'],
        RewardLayer: [18, 'Battle/scene/RewardLayer'],
        WinConBoxLayer: [20, 'Battle/scene/WinConBoxLayer'],
        MiniMapLayer: [24, 'Battle/scene/MiniMapLayer'],
        NoticeInfoLayer: [25, 'Battle/scene/NoticeInfoLayer'],
        TuoGuanLayer: [26, 'Battle/scene/TuoGuanLayer'],
    };
    @property(cc.Prefab)
    battleLayer: any;
    @property(cc.Prefab)
    battleInitLayer: any;
    @property(cc.Prefab)
    miniMapLayer: any;
    @property(cc.Prefab)
    noticeInfoLayer: any;
    @property(cc.SpriteFrame)
    mask: any;
    @property(cc.Texture2D)
    state_texture: any;
}
export default Battle;
