import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class BattleSortLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var func = data.func;
        var pos = data.pos;
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            this.removeFromParent();
        });
        var menu = this.seekNodeByName('menu');
        menu.setPosition(pos);
        for (var i = 0; i < 5; i++) {
            var btn = this.seekCompByName(cc.Button, 'button1_' + i, menu);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
                func && func(sender.node['tag2']);
            });
        }
    }
}
export default BattleSortLayer;
