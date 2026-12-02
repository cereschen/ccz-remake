import UILayer from './UILayer';
const { ccclass, property } = cc._decorator;
@ccclass
class MapInfoLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        this._lab = this.seekCompByName(cc.Label, 'bg0/label');
        this._autoClose = 0 == this.m_ud.getIntegerForKey('MSGBOX_AUTO_CLOSE', 1);
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            do {
                if (this._handle2) {
                    this._lab.string += this._nextString;
                    this.unschedule(this._handle2);
                    this._handle2 = null;
                    this._enabledAutoClose();
                    break;
                }
                this._disAutoClose();
                this._next();
            } while (false);
        });
        this.setData(data);
        this.addEventListener('SKIP', () => {
            this._next();
        });
    }
    _next() {
        if (!this._once) return;
        this._once = false;
        this._data.func();
    }
    setData(data) {
        this._once = true;
        this._data = data;
        if (!data.changePage) {
            var str = this._lab.string;
            data.wepon && (str += '\n');
            str += data.txt;
            var n = 0;
            for (var i = 0; i < str.length; i++)
                if (10 == str.charCodeAt(i)) {
                    n++;
                    if (n > 1) {
                        data.changePage = true;
                        break;
                    }
                }
        }
        var str2 = '';
        data.changePage ? (this._lab.string = '') : data.wepon && (str2 = '\n');
        str2 += data.txt;
        this._wait = data.wait;
        this._nextString = str2;
        var t = 0.02 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.schedule(
            (this._handle2 = () => {
                this._lab.string += this._nextString.substring(0, 1);
                this._nextString = this._nextString.substring(1);
                if (0 == this._nextString.length) {
                    this.unschedule(this._handle2);
                    this._handle2 = null;
                    this._enabledAutoClose();
                }
            }),
            t,
            cc.macro.REPEAT_FOREVER,
        );
    }
    _disAutoClose() {
        do {
            if (!this._handleOver) break;
            this.unschedule(this._handleOver);
            this._handleOver = null;
        } while (false);
    }
    _enabledAutoClose() {
        if (!this._autoClose) return;
        var t = 0.5 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this._wait && (t *= 5);
        this.scheduleOnce(
            (this._handleOver = () => {
                this._next();
            }),
            t,
        );
    }
}
export default MapInfoLayer;
