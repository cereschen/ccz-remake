import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class ProgressLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.m_label = null;
        this.m_process = null;
    }
    onCreate(data) {
        this.m_label = this.seekCompByName(cc.Label, 'label');
        this.addEventListener('setProgress', this.onProcess.bind(this));
    }
    onProcess(p) {
        this.m_label.string = '资源加载中' + Math.floor(100 * p) + '%';
    }
    releaseSelf() {}
}
export default ProgressLayer;
