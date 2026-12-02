import * as BattleConfg from './BattleConfg';
import UILayer from './UILayer';
import * as Config from './Config';
import Instance from './Instance';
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
class ForcesListLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._btns = [];
        this._units1 = [];
        this._units2 = [];
    }
    _onClick(sender, type) {
        if (2 != type) return;
        this.addLayer(Instance.LAYER.UnitInfoLayer, {
            index: sender['tag2'],
            units: 0 == this._sel ? this._units1 : this._units2,
            flag: this._flag,
        });
    }
    releaseSelf() {
        this._nodes.clear();
    }
    onCreate(data) {
        var e_1, _a;
        this._nodes = new cc.NodePool();
        var flag = data.flag;
        this._flag = flag;
        this._setBg('bg1/bg1');
        this._content = this.seekNodeByName('bg1/bg1/box2/scrollview/view/content');
        if (1 & flag) {
            this._units1 = data.ms;
            this._units2 = data.es;
            if (1 & this._flag) {
                this._units1.sort(function (a, b) {
                    var r1 = a.unit();
                    var r2 = b.unit();
                    var v1 = r1.isFamous() ? 0 : 1;
                    var v2 = r2.isFamous() ? 0 : 1;
                    if (v1 != v2) return v1 - v2;
                    v1 = a.index();
                    v2 = b.index();
                    return v1 - v2;
                });
                this._units2.sort(function (a, b) {
                    var r1 = a.unit();
                    var r2 = b.unit();
                    var v1 = r1.isFamous() ? 0 : 1;
                    var v2 = r2.isFamous() ? 0 : 1;
                    if (v1 != v2) return v1 - v2;
                    v1 = a.index();
                    v2 = b.index();
                    return v1 - v2;
                });
            } else {
                this._units1.sort(function (r1, r2) {
                    var v1 = r1.isFamous() ? 0 : 1;
                    var v2 = r2.isFamous() ? 0 : 1;
                    if (v1 != v2) return v1 - v2;
                    v1 = r1.id();
                    v2 = r2.id();
                    return v1 - v2;
                });
                this._units2.sort(function (r1, r2) {
                    var v1 = r1.isFamous() ? 0 : 1;
                    var v2 = r2.isFamous() ? 0 : 1;
                    if (v1 != v2) return v1 - v2;
                    v1 = r1.id();
                    v2 = r2.id();
                    return v1 - v2;
                });
            }
        } else this._units1 = data.ms;
        var btn = this.seekCompByName(cc.Button, 'Panel_cancel');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            this.removeFromParent();
        });
        for (var i = 0; i < 3; i++) {
            var btn_1 = this.seekCompByName(cc.Button, 'bg1/button' + i);
            btn_1.node['tag2'] = i;
            this._btns.push(btn_1);
            if (!(1 & flag) && i < 2) {
                btn_1.node.active = false;
                continue;
            }
            this.addTouchEventListener(btn_1, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                if (2 == tag) {
                    this.removeFromParent();
                    return;
                }
                this._changeSel(sender.node['tag2']);
            });
        }
        try {
            for (var _b = __values(this._content.children), _c = _b.next(); !_c.done; _c = _b.next()) {
                var item = _c.value;
                this.addTouchEventListener(item, this._onClick.bind(this));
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
        this._changeSel(0);
    }
    _changeSel(sel) {
        if (sel == this._sel) return;
        this._sel = sel;
        for (var i = 0; i < 2; i++) {
            var btn = this._btns[i];
            btn.interactable = i != sel;
        }
        var unitsdd = [this._units1, this._units2];
        var units = unitsdd[sel];
        var parent = this._content;
        var cs;
        while (true) {
            cs = parent.children;
            if (cs.length < 1) break;
            this._nodes.put(cs[0]);
        }
        var j = 0;
        var item;
        this.fastInitList(units, 3, (unit_xxx) => {
            if (this._nodes.size() > 0) item = this._nodes.get();
            else {
                item = cc.instantiate(item);
                this.addTouchEventListener(item, this._onClick.bind(this));
            }
            item.parent = this._content;
            item['tag2'] = j;
            var unit2;
            if (1 & this._flag) {
                var unit = unit_xxx;
                unit2 = unit.unit();
                var name = unit2.name();
                var blue = cc.color(17, 17, 251);
                var rad = cc.color(139, 33, 33);
                var black = cc.color(0);
                var ary = [
                    name,
                    unit2.armName(),
                    unit2.lv(),
                    unit2.exp(),
                    unit.hp_cur() + '/' + unit2.hp(),
                    unit.mp_cur() + '/' + unit2.mp(),
                    unit.att(),
                    unit.def(),
                    unit.spr(),
                    unit.cri(),
                    unit.mor(),
                ];
                for (var i = 0; i < 11; i++) {
                    var label = this.seekCompByName(cc.Label, 'label' + i, item);
                    label.string = String(ary[i]);
                    label.node.color = black;
                    if (i > 5) {
                        var state = i - 6;
                        var lift = unit.status(state);
                        lift == BattleConfg.UNIT_STATUS_LIFT.DOWN
                            ? (label.node.color = rad)
                            : lift == BattleConfg.UNIT_STATUS_LIFT.UP && (label.node.color = blue);
                        continue;
                    }
                    i > 3 &&
                        (4 == i
                            ? unit.isZhongDu() && (label.node.color = rad)
                            : 5 == i && unit.isFengZhou() && (label.node.color = rad));
                }
            } else {
                unit2 = unit_xxx;
                var name = unit2.name();
                var ary = [
                    name,
                    unit2.armName(),
                    unit2.lv(),
                    unit2.exp(),
                    unit2.hp() + '/' + unit2.hp(),
                    unit2.mp() + '/' + unit2.mp(),
                    unit2.att(),
                    unit2.spr(),
                    unit2.def1(),
                    unit2.cri(),
                    unit2.mor(),
                ];
                for (var i = 0; i < 11; i++) {
                    var label = this.seekCompByName(cc.Label, 'label' + i, item);
                    label.string = String(ary[i]);
                }
            }
            var sp3 = this.seekCompByName(cc.Sprite, 'box2/mask/face', item);
            this.loadByUrl(
                function (data) {
                    if (data.err) return;
                    sp3.spriteFrame = data.ret;
                },
                'Global/texture/Head/' + Model.instance().unitData(unit2.id(), Config.UNIT_ATTR_NAME.FACE),
                cc.SpriteFrame,
            );
            j++;
        });
    }
}
export default ForcesListLayer;
