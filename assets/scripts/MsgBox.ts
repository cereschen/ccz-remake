import UILayer from './UILayer';
import * as Config from './Config';
const { ccclass, property } = cc._decorator;
@ccclass
class MsgBox extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        this._setBg('bg0');
        this._fn = data.fn;
        this.node.zIndex = Config.Z_INDEX.MSGBOX;
        var flag = 3;
        data.hasOwnProperty('flag') && (flag = data.flag);
        data.txt && (this.seekCompByName(cc.Label, 'bg0/label').string = data.txt);
        var p = this.seekNodeByName('Panel_cancel');
        p['tag2'] = 1;
        this.addTouchEventListener(p, this._callback.bind(this));
        var btns = [];
        for (var i = 0; i < 2; i++) {
            var btn = this.seekNodeByName('bg0/button' + i);
            if (flag & (1 << i)) {
                btns.push(btn);
                btn['tag2'] = i;
                this.addTouchEventListener(btn, this._callback.bind(this));
            } else btn.active = false;
        }
        if (1 == btns.length) {
            var p_1 = btns[0].position;
            p_1.x = 0;
            btns[0].position = p_1;
        }
    }
    _callback(sender, type) {
        if (2 != type) return;
        var tag = sender['tag2'];
        this._fn && this._fn(tag);
        this.removeFromParent();
    }
}
export default MsgBox;
