import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class EditLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.imgs = [];
    }
    @property(cc.SpriteFrame)
    imgs: any;
}
export default EditLayer;
