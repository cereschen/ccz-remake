import UILayer from './UILayer';
import * as Config from './Config';
import Instance from './Instance';
const { ccclass, property } = cc._decorator;
@ccclass
class SkipLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate() {
        this._panel = this.seekNodeByName('panel');
        this._panel.active = false;
        this.node.zIndex = Config.Z_INDEX.SKIP_LAYER;
        this._skipBtn = this.seekCompByName(cc.Button, 'button');
        this.addTouchEventListener(this._skipBtn, (sender, type) => {
            if (2 != type) return;
            this.addLayer(Instance.LAYER.MsgBox, {
                txt: '跳过剧情吗？',
                fn: (val) => {
                    if (0 == val) {
                        sender.node.active = false;
                        this._panel.active = true;
                        this.dispatchEvent('SKIP');
                    }
                },
            });
        });
    }
    swap() {
        this._panel.active = !this._panel.active;
        this._skipBtn.node.active = !this._skipBtn.node.active;
    }
}
export default SkipLayer;
