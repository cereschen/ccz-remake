import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class TuoGuanLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate() {
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            this.dispatchEvent('CANCEL_TUOGUAN');
            this.removeFromParent();
        });
    }
}
export default TuoGuanLayer;
