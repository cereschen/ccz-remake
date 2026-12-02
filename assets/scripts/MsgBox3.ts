import UILayer from './UILayer';
import Instance from './Instance';
const { ccclass, property } = cc._decorator;
@ccclass
class MsgBox3 extends UILayer {
    constructor() {
        super(...arguments);
        this._n = 1;
    }
    onCreate(data) {
        this._setBg('bg0');
        var func = data.func;
        this._count = data.count;
        this._txt = data.txt;
        var lab2 = this.seekCompByName(cc.Label, 'bg0/button0/Background/Label');
        lab2.string = data.lab0;
        var lab = this.seekCompByName(cc.Label, 'bg0/label');
        lab.string = Instance.format(this._txt, this._count);
        this._lab = lab;
        var _loop_1 = (i) => {
            var node = this_1.seekNodeByName('bg0/button' + i);
            node['tag2'] = i;
            this_1.addTouchEventListener(node, (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
                var tag = node['tag2'];
                tag = 0 == tag ? this._n : 0;
                func(tag);
            });
        };
        var this_1 = this;
        for (var i = 0; i < 2; i++) _loop_1(i);
        var exb = this.seekCompByName(cc.EditBox, 'bg0/box1/editbox');
        exb.string = String(this._n);
        this.m_manager.addEvent(this, exb.node, 'textChanged', null, 'cc.EditBox', 'textChanged');
    }
    textChanged(arg0, arg1) {
        var v = Number(arg0);
        v = Math.max(1, Math.min(v, this._count));
        var str = String(v);
        str != arg0 && (arg1.string = str);
        if (this._n != v) {
            this._n = v;
            this.dispatchEvent('INPUT_CHANGE', v);
        }
    }
}
export default MsgBox3;
