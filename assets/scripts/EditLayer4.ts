import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class EditLayer4 extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
        this.imgs = [];
    }
    @property(cc.Node)
    item: any;
    @property(cc.SpriteFrame)
    imgs: any;
}
export default EditLayer4;
