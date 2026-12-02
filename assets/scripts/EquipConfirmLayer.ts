import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class EquipConfirmLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, () => {
            this.removeFromParent();
        });
        var bg = this.seekNodeByName('baseInfo');
        var values = data.values;
        for (var i = 0; i < 8; i++) {
            var lab_1 = this.seekCompByName(cc.Label, 'bg' + i + '/label', bg);
            var val = values[i];
            if (val < 0) {
                lab_1.string = String(val);
                lab_1.node.color = cc.color(12, 125, 0);
            } else if (val > 0) {
                lab_1.string = '+' + val;
                lab_1.node.color = cc.color(185, 6, 6);
            } else lab_1.string = '0';
        }
        var txt = '装备';
        data.hasOwnProperty('txt') && (txt = data.txt);
        var lab = this.seekCompByName(cc.Label, 'button0/Background/Label', bg);
        lab.string = txt;
        for (var i = 0; i < 2; i++) {
            var btn = this.seekCompByName(cc.Button, 'button' + i, bg);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
                var tag = sender.node['tag2'];
                0 == tag && data.func && data.func();
            });
        }
    }
}
export default EquipConfirmLayer;
