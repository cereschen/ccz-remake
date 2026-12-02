import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class MsgBox2 extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(func) {
        this._setBg('bg0');
        var _loop_1 = (i) => {
            var node = this_1.seekNodeByName('bg0/button' + i);
            node['tag2'] = i;
            this_1.addTouchEventListener(node, (sender, type) => {
                if (2 != type) return;
                var tag = node['tag2'];
                this.removeFromParent();
                func(tag);
            });
        };
        var this_1 = this;
        for (var i = 0; i < 2; i++) _loop_1(i);
    }
}
export default MsgBox2;
