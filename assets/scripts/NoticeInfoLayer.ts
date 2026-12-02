import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class NoticeInfoLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.sv = null;
        this.item = null;
        this._show = true;
        this._items = [];
    }
    onCreate() {
        var bg = this.seekNodeByName('bg');
        var btn = this.seekCompByName(cc.Button, 'button', bg);
        var size = bg.getContentSize();
        this._posShow = bg.position;
        this._posHide = cc.v2(this._posShow.x, bg.position.y - size.height);
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            bg.stopAllActions();
            bg.runAction(cc.moveTo(0.6, this._show ? this._posHide : this._posShow).easing(cc.easeQuarticActionOut()));
            this._show = !this._show;
        });
        this.addEventListener('NOTICE_MSG', (info) => {
            do {
                var item1 = void 0;
                if (0 == this._items.length) {
                    item1 = this.item;
                    item1.active = true;
                    this._items.push(item1);
                } else if (this._items.length < 100) {
                    item1 = cc.instantiate(this.item);
                    item1.parent = this.item.parent;
                    this._items.push(item1);
                } else {
                    item1 = this._items.splice(0, 1)[0];
                    item1.removeFromParent(false);
                    this.sv.content.getComponent(cc.Layout).node.addChild(item1);
                    this._items.push(item1);
                }
                var lab = this.seekCompByName(cc.Label, 'lab', item1);
                lab.string = info.txt;
                lab['_forceUpdateRenderData'](true);
                var size_1 = lab.node.getContentSize();
                size_1.height += 8;
                item1.setContentSize(size_1);
                this.sv.scrollToBottom();
            } while (false);
        });
    }
    @property(cc.ScrollView)
    sv: any;
    @property(cc.Node)
    item: any;
}
export default NoticeInfoLayer;
