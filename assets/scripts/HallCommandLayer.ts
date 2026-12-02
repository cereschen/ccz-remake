import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class HallCommandLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate() {
        var btn = this.seekCompByName(cc.Button, 'button');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            this.dispatchEvent('HALL_COMMAND', -1);
        });
        for (var i = 0; i < 5; i++) {
            var btn_1 = this.seekCompByName(cc.Button, 'button' + i);
            btn_1.node['tag2'] = i;
            this.addTouchEventListener(btn_1, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                this.dispatchEvent('HALL_COMMAND', tag);
            });
        }
    }
}
export default HallCommandLayer;
