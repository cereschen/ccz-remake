import UILayer from './UILayer';
import Item from './Item';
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
class ItemUpgradeLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        var e_1, _a, e_2, _b;
        this._setBg('bg');
        this._func = data.func;
        var name = data.name;
        var item = data.item;
        var ary = [item.name(), item.lv(), name];
        for (var i = 0; i < 3; i++) this.seekCompByName(cc.Label, 'bg/label' + i).string = String(ary[i]);
        do {
            var lab = this.seekCompByName(cc.Label, 'bg/scrollview/view/content/label');
            var ary2 = data.value;
            var v0 = ary2[0];
            var v1 = ary2[1];
            if (void 0 == v0 || void 0 == v1) {
                lab.string = '';
                break;
            }
            var vv0 = {};
            try {
                for (
                    var v0_1 = ((e_1 = void 0), __values(v0)), v0_1_1 = v0_1.next();
                    !v0_1_1.done;
                    v0_1_1 = v0_1.next()
                ) {
                    var v = v0_1_1.value;
                    vv0[String(v.i)] = v;
                }
            } catch (e_1_1) {
                e_1 = {
                    error: e_1_1,
                };
            } finally {
                try {
                    v0_1_1 && !v0_1_1.done && (_a = v0_1.return) && _a.call(v0_1);
                } finally {
                    if (e_1) throw e_1.error;
                }
            }
            var vv1 = {};
            try {
                for (
                    var v1_1 = ((e_2 = void 0), __values(v1)), v1_1_1 = v1_1.next();
                    !v1_1_1.done;
                    v1_1_1 = v1_1.next()
                ) {
                    var v = v1_1_1.value;
                    vv1[String(v.i)] = v;
                }
            } catch (e_2_1) {
                e_2 = {
                    error: e_2_1,
                };
            } finally {
                try {
                    v1_1_1 && !v1_1_1.done && (_b = v1_1.return) && _b.call(v1_1);
                } finally {
                    if (e_2) throw e_2.error;
                }
            }
            for (var key in vv0)
                if (vv1.hasOwnProperty(key)) {
                    vv1[key].v -= vv0[key].v;
                    0 == vv1[key].v && delete vv1[key];
                }
            var vs = [];
            for (var key in vv1) vs.push(vv1[key]);
            lab.string = Item.introAddAttr(vs);
        } while (false);
        this._handle = this._callback.bind(this);
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'bg/box2/item').spriteFrame = data.ret;
            },
            'Global/texture/Item/' + item.icon() + '-1',
            cc.SpriteFrame,
        );
        var btn = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            this._handle();
        });
        this.scheduleOnce(this._handle, 3);
    }
    _callback() {
        this._func && this._func();
        this.unschedule(this._handle);
        this.removeFromParent();
    }
}
export default ItemUpgradeLayer;
