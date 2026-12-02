import UILayer from './UILayer';
import * as Config from './Config';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class MagicLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    releaseSelf() {}
    onCreate(id) {
        this._setBg('bg1');
        this.addTouchEventListener(this.seekNodeByName('Panel_cancel'), this._onCloseClick.bind(this));
        var bg1 = this.seekNodeByName('bg1');
        this.addTouchEventListener(this.seekNodeByName('button', bg1), this._onCloseClick.bind(this));
        this.seekCompByName(cc.Label, 'label', bg1).string = Model.instance().magicData(
            id,
            Config.MAGIC_ATTR_NAME.NAME,
        );
        var ary2 = [
            Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.TYPE),
            Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.EXPEND_MP),
        ];
        for (var i = 0; i < 2; i++) this.seekCompByName(cc.Label, 'bg0/label' + i, bg1).string = ary2[i];
        var lab = this.seekCompByName(cc.Label, 'bg1/scrollview/view/content/label', bg1);
        lab.string = Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.INTRO);
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'skill_0', bg1).spriteFrame = data.ret;
            },
            'Global/texture/Magic/' + (Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.ICON) + 1) + '-1',
            cc.SpriteFrame,
        );
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'bg2/img', bg1).spriteFrame = data.ret;
            },
            'Global/texture/Hitarea/' + (Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.HITAREA) + 1) + '-1',
            cc.SpriteFrame,
        );
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'bg3/img', bg1).spriteFrame = data.ret;
            },
            'Global/texture/Effarea/' + (Model.instance().magicData(id, Config.MAGIC_ATTR_NAME.EFFAREA) + 1) + '-1',
            cc.SpriteFrame,
        );
    }
    _onCloseClick(sender, type) {
        if (2 != type) return;
        this.removeFromParent();
    }
}
export default MagicLayer;
