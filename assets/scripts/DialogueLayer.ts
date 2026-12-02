import UILayer from './UILayer';
import * as Config from './Config';
import Model from './Model';
import Unit from './Unit';
import * as HallCfg from './HallCfg';
import Hall from './Hall';
var __values =
    (this && this.__values) ||
    function (o) {
        var s = 'function' === typeof Symbol && Symbol.iterator,
            m = s && o[s],
            i = 0;
        if (m) return m.call(o);
        if (o && 'number' === typeof o.length)
            return {
                next: function () {
                    o && i >= o.length && (o = void 0);
                    return {
                        value: o && o[i++],
                        done: !o,
                    };
                },
            };
        throw new TypeError(s ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
    };
const { ccclass, property } = cc._decorator;
@ccclass
class DialogueLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._index = 0;
        this._bgs = [];
        this._flag = HallCfg.SAY_FLAG.QI_PAO;
    }
    onCreate(data) {
        var e_1, _a;
        var txt = data.txt;
        this._callback = data.fn;
        if (data.hasOwnProperty('flag')) this._flag = data.flag;
        else {
            var v = this.m_ud.getIntegerForKey('MSGBOX_AUTO_CLOSE', 1);
            var autoClose = 0 == this.m_ud.getIntegerForKey('MSGBOX_AUTO_CLOSE', 1);
            autoClose && (this._flag |= HallCfg.SAY_FLAG.AUTO_CLOSE);
        }
        for (var i = 0; i < 2; i++) {
            var bg = this.seekNodeByName('bg' + i);
            bg.removeComponent(cc.Widget);
            this._bgs.push(bg);
        }
        this._y = Math.abs(this._bgs[0].position.y);
        this._strings = [];
        var ary = txt.split('\n');
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var v = ary_1_1.value;
                v.length > 0 && this._strings.push(v);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        this._maxCount = this._strings.length;
        this._next();
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            do {
                if (this._handle) {
                    this._curLab.string += this._nextString;
                    this.unschedule(this._handle);
                    this._handle = null;
                    this._enabledAutoClose();
                    break;
                }
                this._disAutoClose();
                this._next();
            } while (false);
        });
        this.addEventListener('SKIP', () => {
            this._close();
        });
    }
    _disAutoClose() {
        do {
            if (!this._handleOver) break;
            this.unschedule(this._handleOver);
            this._handleOver = null;
        } while (false);
    }
    _enabledAutoClose() {
        if (!(this._flag & HallCfg.SAY_FLAG.AUTO_CLOSE)) return;
        var t = 0.8 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.scheduleOnce(
            (this._handleOver = () => {
                this._next();
            }),
            t,
        );
    }
    setTxt(str) {
        this.seekCompByName(cc.Label, 'bg2/label', this._curBg).string = str;
    }
    _close() {
        this._flag & HallCfg.SAY_FLAG.QI_PAO && this.dispatchEvent('HIDE_SAY', null, true);
        this.removeFromParent();
        this._callback && this._callback();
    }
    _ref() {
        var e_2, _a;
        var i = 0;
        try {
            for (var _b = __values(this._bgs), _c = _b.next(); !_c.done; _c = _b.next()) {
                var node = _c.value;
                node.active = DialogueLayer.s_unitIdx % 2 == i;
                node.active && (this._curBg = node);
                i++;
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
    }
    _next() {
        var first = true;
        this._nextString = void 0;
        var running = true;
        while (running) {
            if (this._index >= this._maxCount) {
                first && this._close();
                break;
            }
            var name9 = this._strings[this._index];
            if ('&' == name9.charAt(0)) {
                if (!first) break;
                this._index++;
                var id111 = Number(name9.substring(1));
                var layer = this.getLayer(Hall.LAYER.HallLayer);
                var unit = layer.unit(id111);
                if (unit) {
                    var idx2 = unit.id();
                    idx2 != DialogueLayer.s_lastId && DialogueLayer.s_unitIdx++;
                    0 == idx2 && (DialogueLayer.s_unitIdx = 0);
                    DialogueLayer.s_lastId = idx2;
                    this._ref();
                    var p = this._curBg.position;
                    unit && unit.YPos() < -50
                        ? (p.y = this._y - this._curBg.getContentSize().height)
                        : (p.y = -this._y);
                    this._curBg.position = p;
                } else this._ref();
                var face = Model.instance().unitData(id111, Config.UNIT_ATTR_NAME.FACE);
                var url = 'Global/texture/Head/' + face;
                var name = Unit.unitName(id111);
                this.seekCompByName(cc.Label, 'label', this._curBg).string = name;
                var lab = this.seekCompByName(cc.Label, 'bg2/label', this._curBg);
                lab.string = '';
                this._curLab = lab;
                this._nextString = this._strings[this._index++];
                this._line = 1;
                this._flag & HallCfg.SAY_FLAG.QI_PAO && this.dispatchEvent('SHOW_SAY', id111, true);
                this.loadByUrl(
                    (data) => {
                        if (data.err) return;
                        var face = this.seekCompByName(cc.Sprite, 'face', this._curBg);
                        face.spriteFrame = data.ret;
                    },
                    url,
                    cc.SpriteFrame,
                );
            } else {
                var str = void 0;
                if (this._line < 3) str = this._nextString + '\n';
                else {
                    this._curLab.string = '';
                    str = '';
                    this._line = 0;
                }
                this._nextString = str + this._strings[this._index++];
                this._line++;
            }
            first = false;
            if (this._line % 3 == 0) break;
        }
        var t = 0.02 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.schedule(
            (this._handle = () => {
                var str = this._nextString.substring(0, 1);
                this._curLab.string += str;
                this._nextString = this._nextString.substring(1);
                if (this._nextString.length < 1) {
                    this.unschedule(this._handle);
                    this._handle = null;
                    this._enabledAutoClose();
                    running = false;
                }
            }),
            t,
            cc.macro.REPEAT_FOREVER,
        );
    }
    static s_unitIdx = 0;
}
export default DialogueLayer;
