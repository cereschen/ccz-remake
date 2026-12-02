import UILayer from './UILayer';
import Sound from './Sound';
import UserDefault from './UserDefault';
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
class SettingLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._names = ['', '', 'MINI_MAP', 'MSGBOX_AUTO_CLOSE'];
        this._names2 = ['MSG_SPEED', 'GAME_SPEED', 'NOTIFY_LV'];
        this._flag = 0;
        this._slid = void 0;
    }
    check(arg0) {
        do {
            var tag = arg0.node['tag2'];
            var enabled = arg0.isChecked;
            if (0 == tag) {
                Sound.getInstance().setMusicON(enabled);
                break;
            }
            if (1 == tag) {
                Sound.getInstance().setEffectON(enabled);
                break;
            }
            UserDefault.getInstance().setIntegerForKey(this._names[tag], enabled ? 1 : 0);
        } while (false);
    }
    onDestroy() {
        if (1 & this._flag) {
            var speed = 10 * this._slid.progress;
            UserDefault.getInstance().setIntegerForKey('GAME_SPEED', speed);
            cc.director.getScheduler().setTimeScale(speed + 1);
        }
    }
    check2(t) {
        var tag = t.node['tag2'];
        var t1 = (tag >> 8) & 255;
        var t2 = 255 & tag;
        UserDefault.getInstance().setIntegerForKey(this._names2[t1], t2);
    }
    onCreate() {
        var e_1, _a;
        this._setBg('bg');
        var names = ['Panel_cancel', 'bg/button'];
        try {
            for (
                var names_1 = __values(names), names_1_1 = names_1.next();
                !names_1_1.done;
                names_1_1 = names_1.next()
            ) {
                var name = names_1_1.value;
                var btn = this.seekNodeByName(name);
                this.addTouchEventListener(btn, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                });
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                names_1_1 && !names_1_1.done && (_a = names_1.return) && _a.call(names_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        for (var i = 0; i < 4; i++) {
            var toggle = this.seekCompByName(cc.Toggle, 'bg/button' + i + '/toggle');
            toggle.node['tag2'] = i;
            var v_1 = UserDefault.getInstance().getIntegerForKey(this._names[i], 1);
            0 == v_1 ? toggle.uncheck() : toggle.check();
            var handler = new cc.Component.EventHandler();
            handler.target = this.node;
            handler.component = 'SettingLayer';
            handler.handler = 'check';
            toggle.checkEvents.push(handler);
        }
        for (var i = 0; i < 4; i++) {
            var box6 = this.seekNodeByName('bg/panel3/item' + i);
            box6['tag2'] = i;
            this.addTouchEventListener(box6, (sender, type) => {
                if (2 != type) return;
                var tag = sender['tag2'];
                this._selItem(tag);
                UserDefault.getInstance().setIntegerForKey('BG_IDX', tag);
                this._setBg('bg');
            });
        }
        for (var i = 0; i < 3; i++) {
            if (1 == i) continue;
            var v_2 = UserDefault.getInstance().getIntegerForKey(this._names2[i], 1);
            var len = 3 == i ? 5 : 3;
            for (var j = 0; j < len; j++) {
                var t = this.seekCompByName(cc.Toggle, 'bg/panel' + i + '/toggleContainer/toggle' + j);
                t.node['tag2'] = (i << 8) | j;
                j == v_2 && t.check();
                var handler = new cc.Component.EventHandler();
                handler.target = this.node;
                handler.component = 'SettingLayer';
                handler.handler = 'check2';
                t.checkEvents.push(handler);
            }
        }
        var slid = this.seekCompByName(cc.Slider, 'bg/panel1/slider');
        this._slid = slid;
        slid.progress = UserDefault.getInstance().getIntegerForKey('GAME_SPEED', 0) / 10;
        var v = UserDefault.getInstance().getIntegerForKey('BG_IDX', 0);
        this._selItem(v);
    }
    onSlider(arg0, arg1) {
        this._flag |= 1;
    }
    _selItem(idx) {
        for (var i = 0; i < 4; i++) {
            var box6 = this.seekNodeByName('bg/panel3/item' + i + '/box6');
            var b = i == idx;
            box6.active = b;
            box6.stopAllActions();
            b && box6.runAction(cc.sequence(cc.fadeIn(0.3), cc.fadeOut(0.3)).repeatForever());
        }
    }
}
export default SettingLayer;
