import UILayer from './UILayer';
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
class WinConBoxLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.lab = null;
    }
    onCreate(data) {
        var e_1, _a;
        this._setBg('bg0');
        this.lab.string = data.info;
        var sw = this.seekCompByName(cc.ScrollView, 'bg0/scrollview');
        sw.scrollToTop();
        var names = ['bg0/button', 'Panel_cancel'];
        try {
            for (
                var names_1 = __values(names), names_1_1 = names_1.next();
                !names_1_1.done;
                names_1_1 = names_1.next()
            ) {
                var v = names_1_1.value;
                var node = this.seekNodeByName(v);
                this.addTouchEventListener(node, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                    data.func();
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
    }
    @property(cc.Label)
    lab: any;
}
export default WinConBoxLayer;
