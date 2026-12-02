import UILayer from './UILayer';
import Model from './Model';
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
class UnitListLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
    }
    onCreate(data) {
        var e_1, _a;
        this._setBg('bg1');
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        this.addTouchEventListener(Panel_cancel, (sender, type) => {
            if (2 != type) return;
            this.node.active = false;
        });
        var bg = this.seekNodeByName('bg1');
        bg.position = data.pos;
        var units = Model.instance().units();
        units.sort(function (a, b) {
            return a.id() - b.id();
        });
        var idx = 0;
        var _loop_1 = (unit) => {
            var item;
            if (0 == idx) item = this_1.item;
            else {
                item = cc.instantiate(this_1.item);
                item.parent = this_1.item.parent;
            }
            item['tag2'] = idx;
            var name = [unit.name(), unit.armName()];
            for (var i = 0; i < 2; i++) this_1.seekCompByName(cc.Label, 'label' + i, item).string = name[i];
            this_1.addTouchEventListener(item, (sender, type) => {
                if (2 != type) return;
                var tag = item['tag2'];
                this.node.active = false;
                this.dispatchEvent('CHANGE_UNIT', units[tag]);
            });
            idx++;
        };
        var this_1 = this;
        try {
            for (
                var units_1 = __values(units), units_1_1 = units_1.next();
                !units_1_1.done;
                units_1_1 = units_1.next()
            ) {
                var unit = units_1_1.value;
                _loop_1(unit);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                units_1_1 && !units_1_1.done && (_a = units_1.return) && _a.call(units_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
    }
    @property(cc.Node)
    item: any;
}
export default UnitListLayer;
