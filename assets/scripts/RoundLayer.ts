import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class RoundLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var round = data.round;
        var fn = data.fn;
        var lab0 = this.seekCompByName(cc.Label, 'label0');
        var lab1 = this.seekCompByName(cc.Label, 'label1');
        var lab2 = this.seekCompByName(cc.Label, 'label2');
        var b = false;
        if (round) {
            b = true;
            var end = false;
            data.hasOwnProperty('end') && (end = data.end);
            lab1.string = end ? '最终回合' : '第' + round + '回合';
            this.dispatchEvent('SAVE_GAME', {
                idx: 20,
            });
        }
        lab0.node.active = b;
        lab1.node.active = b;
        lab2.node.active = !b;
        this.scheduleOnce(() => {
            this.removeFromParent();
            fn();
        }, 2);
    }
}
export default RoundLayer;
