import * as Manager from './Manager';
import UILayer from './UILayer';
import * as Config from './Config';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class TerrainInfoLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.gray = null;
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
        bg.position = cc.v3(p);
    }
    onCreate(data) {
        var idx = data.idx;
        this._setpos(data.node);
        var flag2 = 1;
        data.hasOwnProperty('flag') && (flag2 = data.flag);
        var label0 = this.seekCompByName(cc.Label, 'bg/label0');
        var val = Model.instance().terrainResume(idx);
        var info = '';
        val.hp > 0 && (info += '可恢复HP');
        val.mp > 0 && (info += '、MP');
        label0.string = info;
        1 & flag2 &&
            this.scheduleOnce(() => {
                this.removeFromParent();
            }, 3);
        var sp = this.seekCompByName(cc.Sprite, 'bg/terrain0');
        var fs = Manager.getManager().getCurScene();
        fs._battleLayer.setTerrainSprite(sp, data.x, data.y);
        if (idx == Config.TERRAIN.HUO) {
            var node = new cc.Node();
            node.parent = sp.node.parent;
            node.setContentSize(sp.node.getContentSize());
            node.position = sp.node.position;
            node.opacity = 153;
            var sp2_1 = node.addComponent(cc.Sprite);
            sp2_1.type = cc.Sprite.Type.SIMPLE;
            sp2_1.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            sp2_1.trim = false;
            this.loadByUrl(
                function (data) {
                    if (data.err) return;
                    var sa = data.ret;
                    sp2_1.spriteFrame = new cc.SpriteFrame(
                        sa,
                        cc.rect(0, 0, Config.TITLE_SIZE, Config.TITLE_SIZE),
                        false,
                        cc.v2(0, 0),
                        cc.rect(0, 0, Config.TITLE_SIZE, Config.TITLE_SIZE),
                    );
                },
                'Global/texture/Mark/huo_tex',
                cc.Texture2D,
            );
        }
        this.seekCompByName(cc.Label, 'bg/label').string = Model.instance().getTerrainName(idx);
        var flag = Model.instance().magicTerrain(idx);
        for (var i = 0; i < 4; i++) {
            if (flag & (1 << i)) continue;
            this.seekCompByName(cc.Sprite, 'bg/skill_' + i).setMaterial(0, this.gray);
        }
    }
    @property(cc.Material)
    gray: any;
}
export default TerrainInfoLayer;
