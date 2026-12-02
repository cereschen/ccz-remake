import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class WinConditionsLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var txt = data.txt;
        var fn = data.fn;
        var round = data.round;
        var lab1 = this.seekCompByName(cc.Label, 'label1');
        lab1.string = txt;
        var lab2 = this.seekCompByName(cc.Label, 'label2');
        lab2.string = '限制回合数 ' + round;
        var count = 2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1;
        this.scheduleOnce(() => {
            fn();
            this.removeFromParent();
        }, count);
    }
}
export default WinConditionsLayer;
