import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class LoadLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var b = void 0 != data;
        var lab = this.seekCompByName(cc.Label, 'label');
        lab.node.active = b;
        b && (lab.string = data);
    }
}
export default LoadLayer;
