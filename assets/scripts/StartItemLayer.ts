import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class StartItemLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate() {
        this._setBg('bg1');
        var Panel_cancel = this.searchNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            this.node.active = false;
        });
        var _loop_1 = (i) => {
            var btn = this_1.seekCompByName(cc.Button, 'bg1/button' + i);
            btn.node['tag2'] = i;
            this_1.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                this.dispatchEvent('START_ITEM_CHOICE', btn.node['tag2']);
                this.node.active = false;
            });
        };
        var this_1 = this;
        for (var i = 0; i < 4; i++) _loop_1(i);
    }
}
export default StartItemLayer;
