import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class InfoLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._delay = 1;
    }
    onCreate(data) {
        this._func = data.func;
        this._autoClose = 0 == this.m_ud.getIntegerForKey('MSGBOX_AUTO_CLOSE', 1);
        var lab = this.seekCompByName(cc.Label, 'bg/label');
        this._curLab = lab;
        var txt = data.txt;
        data.hasOwnProperty('delay') && (this._delay = data.delay);
        this._nextString = txt;
        lab.string = txt;
        txt.length < 10 && (this._autoClose = true);
        lab['_forceUpdateRenderData'](true);
        var node = this.seekNodeByName('bg');
        var size = lab.node.getContentSize();
        lab.node.position = cc.v3(-size.width / 2, size.height / 2 - 4);
        size.width += 100;
        size.height += 70;
        node.setContentSize(size);
        var btn = this.seekNodeByName('Panel_cancel');
        this._curLab.string = '';
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            do {
                if (this._handle2) {
                    this._curLab.string += this._nextString;
                    this.unschedule(this._handle2);
                    this._handle2 = void 0;
                    this.autoClose();
                    break;
                }
                this.disAutoClose();
                this._next();
            } while (false);
        });
        this.addEventListener('SKIP', () => {
            this.disAutoClose();
            this._next();
        });
        var count = 2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1;
        var t = 0.02 * count;
        this.schedule(
            (this._handle2 = () => {
                this._curLab.string += this._nextString.substring(0, 1);
                this._nextString = this._nextString.substring(1);
                if (0 == this._nextString.length) {
                    this.unschedule(this._handle2);
                    this._handle2 = null;
                    this.autoClose();
                }
            }),
            t,
            cc.macro.REPEAT_FOREVER,
        );
    }
    autoClose() {
        if (!this._autoClose) return;
        this.scheduleOnce(
            (this._handle = () => {
                this._handle = null;
                this._next();
            }),
            this._delay,
        );
    }
    disAutoClose() {
        if (this._handle) {
            this.unschedule(this._handle);
            this._handle = null;
        }
    }
    _next() {
        this._func && this._func();
        this.removeFromParent();
    }
}
export default InfoLayer;
