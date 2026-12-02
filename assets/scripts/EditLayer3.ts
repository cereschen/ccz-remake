import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class EditLayer3 extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
    }
    @property(cc.Node)
    item: any;
}
export default EditLayer3;
