import UILayer from './UILayer';
import * as Config from './Config';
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
class ToastLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.m_item = null;
        this.m_items = [];
    }
    onCreate(data) {
        this.m_item = this.seekNodeByName('sprite_bg');
        this.m_item.active = false;
        this.createItem(data);
        this.node.zIndex = Config.Z_INDEX.TOAST;
    }
    createItem(text) {
        var e_1, _a;
        if ('' == text) {
            this.removeFromParent();
            return;
        }
        var item;
        var y = this.m_item.y;
        if (5 == this.m_items.length) {
            item = this.m_items.shift();
            item.stopAllActions();
            item.opacity = 255;
            item.y = y;
        } else {
            item = cc.instantiate(this.m_item);
            item.parent = this.m_item.parent;
            item.x = 0;
            item.active = true;
        }
        var label = this.seekCompByName(cc.Label, 'label', item);
        label.string = text;
        var m = 0;
        try {
            for (var _b = __values(this.m_items), _c = _b.next(); !_c.done; _c = _b.next()) {
                var v = _c.value;
                var aa = cc.moveTo(0.2, cc.v2(0, 85 * (this.m_items.length - m) + y));
                m++;
                v.stopActionByTag(222);
                aa.setTag(222);
                v.runAction(aa);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        this.m_items.push(item);
        var act = cc.sequence(
            cc.delayTime(4),
            cc.fadeOut(1),
            cc.callFunc((sender) => {
                var e_2, _a;
                var i = 0;
                try {
                    for (var _b = __values(this.m_items), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var iterator = _c.value;
                        if (iterator == sender) {
                            this.m_items.splice(i, 1);
                            0 == this.m_items.length && this.removeFromParent();
                            break;
                        }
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
                sender.destroy();
            }),
        );
        act.setTag(111);
        item.runAction(act);
    }
    onBack() {
        return false;
    }
}
export default ToastLayer;
