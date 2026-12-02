import InfoBaseLayer from './InfoBaseLayer';
const { ccclass, property } = cc._decorator;
@ccclass
class CommandLayer extends InfoBaseLayer {
    constructor() {
        super(...arguments);
        this.huise = null;
    }
    onCreate(data) {
        this._setBg('bg');
        var c = data.c;
        this._setpos(c.node());
        this._callBack = data.func;
        var flag = data.flag;
        var node = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(node, (sender, type) => {
            if (2 != type) return;
            this.removeFromParent();
            this._callBack(6);
        });
        for (var i = 0; i < 7; i++) {
            var btn = this.seekCompByName(cc.Button, 'bg/button' + i);
            if (i < 5) {
                var b = 0 != ((1 << i) & flag);
                btn.interactable = b;
                if (!b) {
                    var lab = this.seekNodeByName('Background/Label', btn.node);
                    lab.color = cc.color(10526880);
                    for (var j = 0; j < 2; j++) {
                        var img = this.seekCompByName(cc.Sprite, 'Background/img' + j, btn.node);
                        img.setMaterial(0, this.huise);
                    }
                }
            }
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
                this._callBack(sender.node['tag2']);
            });
        }
    }
    @property(cc.Material)
    huise: any;
}
export default CommandLayer;
