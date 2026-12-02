import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class SectionLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._count = 0;
    }
    onCreate(data) {
        var ary = ['十', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
        this._data = data;
        var lab = this.seekCompByName(cc.Label, 'bg0/label');
        this._lab = lab;
        var str = '章';
        var idx = data.idx;
        while (idx > 0) {
            var index = idx % 10;
            str = ary[index] + str;
            idx = Math.floor(idx / 10);
        }
        str = '第' + str;
        lab.string = str;
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            this.next();
        });
        var count = 2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1;
        this.schedule(() => {
            this.next();
        }, count);
    }
    next() {
        this._count++;
        if (1 == this._count) this._lab.string = this._data.name;
        else if (2 == this._count) {
            this._data.func();
            this.removeFromParent();
        }
    }
}
export default SectionLayer;
