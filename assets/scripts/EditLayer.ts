import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class EditLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
        this.item1 = null;
        this.item2 = null;
        this.item3 = null;
        this.item4 = null;
    }
    @property(cc.Node)
    item: any;
    @property(cc.Node)
    item1: any;
    @property(cc.Node)
    item2: any;
    @property(cc.Node)
    item3: any;
    @property(cc.Node)
    item4: any;
}
export default EditLayer;
