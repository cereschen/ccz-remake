import UILayer from './UILayer';
import * as Config from './Config';
const { ccclass, property } = cc._decorator;
@ccclass
class ChooseLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        this.node.zIndex = Config.Z_INDEX.CHOICE_LAYER;
        -1 != data.face &&
            this.loadByUrl(
                (data) => {
                    if (data.err) return;
                    this.seekCompByName(cc.Sprite, 'bg/face').spriteFrame = data.ret;
                },
                'Global/texture/Head/' + data.face,
                cc.SpriteFrame,
            );
        var info = data.info;
        info = info.replace(/\\n/g, '\n');
        var ary = info.split('\n');
        for (var i = 1; i < 4; i++) {
            var btn = this.seekCompByName(cc.Button, 'bg/bg3/button' + i);
            btn.node['tag2'] = i;
            btn.node.active = i <= ary.length;
            if (btn.node.active) {
                this.seekCompByName(cc.Label, 'bg6/Label', btn.node).string = ary[i - 1];
                this.addTouchEventListener(btn, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                    data.fn(sender.node['tag2']);
                });
            }
        }
    }
}
export default ChooseLayer;
