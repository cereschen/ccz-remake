import * as Config from './Config';
import Instance from './Instance';
import Model from './Model';
import Hall from './Hall';
import UnitInfoBaseLayer from './UnitInfoBaseLayer';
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
class EquipLayer extends UnitInfoBaseLayer {
    constructor() {
        super(...arguments);
    }
    onCreate(unit_id) {
        this._setBg('bg1');
        super.onCreate(void 0);
        var btn = this.seekNodeByName('bg1/button8');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            var info = '&' + unit_id + '\n确定通知所有人卸下装备？';
            this.addLayer(Hall.LAYER.DialogueLayer, {
                flag: 0,
                txt: info,
            });
            this.addLayer(Instance.LAYER.MsgBox2, (sel) => {
                var e_1, _a;
                this.removeLayer(Hall.LAYER.DialogueLayer);
                if (0 == sel) {
                    var units = Model.instance().units();
                    try {
                        for (
                            var units_1 = __values(units), units_1_1 = units_1.next();
                            !units_1_1.done;
                            units_1_1 = units_1.next()
                        ) {
                            var unit = units_1_1.value;
                            for (var i = 0; i < 3; i++) unit.equipItem(void 0, i, 1);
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
                    this.refUnitInfo();
                }
            });
        });
        btn = this.seekNodeByName('bg1/button9');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            this.dispatchEvent('AUTO_EQUIPS');
        });
        this.addEventListener('AUTO_EQUIPS_OVER', () => {
            this.playSoundEffect(Config.SOUND_INDEX.PUSH_STORE);
            this.refUnitInfo();
        });
    }
    bags() {
        var bags = Model.instance().items(
            Config.ITEM_CATEGORY_FLAG.WEAPONS | Config.ITEM_CATEGORY_FLAG.ARMOR | Config.ITEM_CATEGORY_FLAG.AUXILIARY,
            false,
        );
        return bags;
    }
    refItem(unit, index, info, node) {
        var e_2, _a;
        var item = this._bags[index];
        var canEquip = 0 == unit.canEquip(item);
        var exp = info.exp();
        var EXP_LIMIT = Model.EXP_LIMIT;
        var ary = [info.name(), info.name_property(), info.lv(), exp == EXP_LIMIT ? 'MAX' : exp];
        var idx = 0;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var val = ary_1_1.value;
                var lab = this.seekCompByName(cc.Label, 'label' + idx, node);
                lab.string = String(val);
                lab.node.color = canEquip ? this._color1 : 5 == idx ? this._color2 : this._color3;
                idx++;
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
    }
    clickItem(item3) {
        var category = item3.category();
        var is = Model.instance().itemStore();
        is.del(item3);
        this._unit.equipItem(item3, category, 1);
        this.playSoundEffect(Config.SOUND_INDEX.PUSH_STORE);
        this.refUnitInfo();
        this.dispatchEvent('UNIT_EQUIP_CHANGE', this._unit.id());
    }
    equip(type, tag) {
        switch (type) {
            case 0:
                this._unHandle();
                this.scheduleOnce(
                    (this._handle = () => {
                        this._handle = void 0;
                        var item = this._unit.equip(tag);
                        item && this.addLayer(Instance.LAYER.ItemLayer, item);
                    }),
                    1,
                );
                break;
            case 2:
                if (this._handle) {
                    this._unHandle();
                    do {
                        var item = this._unit.equip(tag);
                        if (!item) break;
                        var ary1 = this._values(this._unit);
                        var oleItem = this._unit.equipItem(void 0, tag, 2);
                        var ary2 = this._values(this._unit);
                        this._unit.equipItem(oleItem, tag);
                        var values = [];
                        for (var i = 0; i < 8; i++) values.push(ary2[i] - ary1[i]);
                        this.addLayer(Hall.LAYER.EquipConfirmLayer, {
                            txt: '卸下',
                            func: () => {
                                this._unit.equipItem(void 0, tag, 3);
                                this.dispatchEvent('UNIT_EQUIP_CHANGE', this._unit.id());
                                this.refUnitInfo();
                            },
                            values: values,
                        });
                    } while (false);
                }
                break;
            case 3:
                this._unHandle();
        }
    }
}
export default EquipLayer;
