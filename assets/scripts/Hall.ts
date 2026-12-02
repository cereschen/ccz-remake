import UIScene from './UIScene';
import UserDefault from './UserDefault';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class Hall extends UIScene {
    constructor() {
        super(...arguments);
        this.halllayer = null;
        this.dialoguelayer = null;
        this.skiplayer = null;
        this.qipao = null;
        this.m_hallLayer = null;
    }
    onCreate(data) {
        this.m_hallLayer = this.addLayer(Hall.LAYER.HallLayer, data);
        this.addEventListener('SAVE_GAME', (data1) => {
            var data = {};
            this.m_hallLayer.save(data);
            var data2 = {};
            Model.instance().save(data2);
            data.model = data2;
            var str = JSON.stringify(data);
            UserDefault.getInstance().setStringForKey('save' + data1.idx, str);
            data1.func && data1.func();
        });
    }
    getResource(path) {
        if (path == Hall.LAYER.HallLayer[1]) return this.halllayer;
        if (path == Hall.LAYER.DialogueLayer[1]) return this.dialoguelayer;
        if (path == Hall.LAYER.SkipLayer[1]) return this.skiplayer;
    }
    static LAYER = {
        HallLayer: [0, 'Hall/scene/HallLayer'],
        DialogueLayer: [1, 'Global/scene/DialogueLayer'],
        SectionLayer: [3, 'Hall/scene/SectionLayer'],
        MapInfoLayer: [4, 'Hall/scene/MapInfoLayer'],
        HallCommandLayer: [5, 'Hall/scene/HallCommandLayer'],
        HallMenuLayer: [6, 'Hall/scene/HallMenuLayer'],
        StartBattleLayer: [7, 'Hall/scene/StartBattleLayer'],
        EquipLayer: [8, 'Hall/scene/EquipLayer'],
        UnitListLayer: [9, 'Hall/scene/UnitListLayer'],
        BuyLayer: [10, 'Hall/scene/BuyLayer'],
        SellLayer: [11, 'Hall/scene/SellLayer'],
        SkipLayer: [14, 'Hall/scene/SkipLayer'],
        EditLayer4: [15, 'Hall/scene/EditLayer4'],
        BattleViewLayer: [16, 'Hall/scene/BattleViewLayer'],
        HelpLayer: [17, 'Hall/scene/HelpLayer'],
        EquipConfirmLayer: [18, 'Hall/scene/EquipConfirmLayer'],
        BattleSortLayer: [19, 'Hall/scene/BattleSortLayer'],
    };
    @property(cc.Prefab)
    halllayer: any;
    @property(cc.Prefab)
    dialoguelayer: any;
    @property(cc.Prefab)
    skiplayer: any;
    @property(cc.SpriteFrame)
    qipao: any;
}
export default Hall;
