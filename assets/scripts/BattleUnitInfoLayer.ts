import UILayer from './UILayer';
import * as Config from './Config';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class BattleUnitInfoLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    _setpos(node) {
        var pos = this.convertToWorldSpaceAR(node);
        var bg = this.seekNodeByName('bg');
        var size = bg.getContentSize();
        var p = cc.v2(pos.x + 48 + size.width / 2, pos.y - size.height / 2 + 48);
        var size1 = this.node.getContentSize();
        var halfw = size1.width / 2;
        var halfh = size1.height / 2;
        var bghalfw = size.width / 2;
        var bghalfh = size.height / 2;
        -p.y + bghalfh > halfh && (p.y += size.height - 96);
        p.x + bghalfw > halfw && (p.x -= size.width + 96);
        p.y = Math.min(p.y, halfh - bghalfh);
        p.y = Math.max(p.y, -(halfh - bghalfh));
        bg.position = cc.v3(p);
    }
    onCreate(data) {
        var flag = 1;
        data.hasOwnProperty('flag') && (flag = data.flag);
        1 & flag &&
            this.createTime(
                () => {
                    this.removeFromParent();
                },
                3,
                true,
            );
        var unit = data.unit;
        var terrainId = unit.terrain();
        this._setpos(unit.node());
        var bg = this.seekNodeByName('bg');
        var unitss = unit.unit();
        var ty = ['我军', '友军', '敌军'];
        var type = Math.min(2, unit.type());
        var EXP_LIMIT = Model.EXP_LIMIT;
        var exp3 = unitss.exp();
        var exp4 = exp3;
        exp4 == EXP_LIMIT && (exp4 = 'MAX');
        var ary = [
            unitss.name(),
            unitss.armName(),
            unitss.lv(),
            ty[type],
            Model.instance().getTerrainName(terrainId),
            10 * unit.getArmTerrain(terrainId).effect + '%',
            exp4,
        ];
        var labels = [];
        for (var i = 0; i < ary.length; i++) {
            var lab = this.seekCompByName(cc.Label, 'label' + i, bg);
            lab.string = String(ary[i]);
            labels.push(lab);
        }
        var arys = [
            [unit.hp_cur(), unit.hp()],
            [unit.mp_cur(), unit.mp()],
        ];
        for (var i_1 = 0; i_1 < 2; i_1++) {
            var p = this.seekCompByName(cc.ProgressBar, 'bg/p' + i_1);
            var v = arys[i_1];
            p.progress = v[0] / v[1];
            for (var j = 0; j < 2; j++) this.seekCompByName(cc.Label, 'label' + j, p.node).string = String(v[j]);
        }
        var cs = [
            [12582912, 0, 0],
            [4208, 53488, 488824],
            [12670215, 15765536, 8411152],
        ];
        var cs2 = cs[Math.min(2, type)];
        labels[0].node.getComponent(cc.LabelOutline).color = cc.color(cs2[0]);
        labels[3].node.color = cc.color(cs2[1]);
        labels[3].node.getComponent(cc.LabelOutline).color = cc.color(cs2[2]);
        var b = type == Config.UNIT_TYPE.MINE;
        labels[3].node.active = !b;
        labels[6].node.active = b;
        b && exp3 == EXP_LIMIT && (labels[6].node.color = cc.color(0, 204, 255));
        this.seekNodeByName('bg/labelx').active = b;
    }
}
export default BattleUnitInfoLayer;
