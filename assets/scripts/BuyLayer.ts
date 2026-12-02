import * as Config from './Config';
import Instance from './Instance';
import Item from './Item';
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
class BuyLayer extends UnitInfoBaseLayer {
    constructor() {
        super(...arguments);
        this.item2 = null;
        this._panels = [];
        this._btns = [];
    }
    bags() {
        var e_1, _a;
        if (!this._keys) {
            this._keys = [];
            try {
                for (var _b = __values(this._data['item_ids']), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var id = _c.value;
                    var item = new Item(id, 1);
                    if (item.category() > Config.ITEM_CATEGORY.AUXILIARY) continue;
                    this._keys.push(item);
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
        }
        return this._keys;
    }
    clickFront(item) {
        if (Model.instance().money() < item.price()) {
            this.cmdToast('金币不足，无法购买');
            return false;
        }
        return true;
    }
    onCreate(data) {
        this._data = data;
        super.onCreate(data);
        this._setBg('bg1');
        for (var i = 0; i < 2; i++) this._panels.push(this.seekNodeByName('bg1/box1/box' + i));
        var lab = this.seekCompByName(cc.Label, 'bg1/box2/label');
        lab.string = String(Model.instance().money());
        for (var i = 0; i < 2; i++) {
            var btn = this.seekCompByName(cc.Button, 'bg1/box1/button' + i);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                this.sel(tag);
            });
            this._btns.push(btn);
        }
        this.sel(0);
        this.addEventListener('INPUT_CHANGE', (n) => {
            var info =
                n +
                '个' +
                this._curItem.name() +
                '需要' +
                this._curItem.price() * n +
                '。\n要买进吗？';
            var layer = this.getLayer(Hall.LAYER.DialogueLayer);
            layer.setTxt(info);
        });
        this.addEventListener('MONEY_CHANGE', (money) => {
            this.seekCompByName(cc.Label, 'bg1/box2/label').string = String(money);
        });
    }
    _initList(ids) {
        var e_2, _a, e_3, _b;
        var bags = [];
        try {
            for (var ids_1 = __values(ids), ids_1_1 = ids_1.next(); !ids_1_1.done; ids_1_1 = ids_1.next()) {
                var id = ids_1_1.value;
                var item = new Item(id, 1);
                if (item.category() != Config.ITEM_CATEGORY.PROPERTY) continue;
                bags.push(item);
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                ids_1_1 && !ids_1_1.done && (_a = ids_1.return) && _a.call(ids_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        bags.sort(function (a, b) {
            return a.id() - b.id();
        });
        this._bags2 = bags;
        if (bags.length < 1) {
            this.item2.active = false;
            return;
        }
        this._items2 = [];
        var money = Model.instance().money();
        var idx = 0;
        var _loop_1 = (bag) => {
            var e_4, _a;
            var item;
            if (0 == idx) item = this_1.item2;
            else {
                item = cc.instantiate(this_1.item2);
                item.parent = this_1.item2.parent;
            }
            item['tag2'] = idx;
            this_1.loadByUrl(
                (data) => {
                    if (data.err) return;
                    var sp = this.seekCompByName(cc.Sprite, 'box2/icon', item);
                    sp.spriteFrame = data.ret;
                },
                'Global/texture/Item/' + bag.icon() + '-1',
                cc.SpriteFrame,
            );
            var b = money < bag.price();
            var color = b ? this_1._color3 : this_1._color1;
            var color2 = b ? this_1._color2 : this_1._color1;
            this_1._items2.push(item);
            var c_info = Model.instance().itemTotal(bag);
            var names = [bag.name(), c_info.tn, bag.price()];
            var i = 0;
            try {
                for (
                    var names_1 = ((e_4 = void 0), __values(names)), names_1_1 = names_1.next();
                    !names_1_1.done;
                    names_1_1 = names_1.next()
                ) {
                    var v = names_1_1.value;
                    var lab = this_1.seekCompByName(cc.Label, 'label' + i, item);
                    lab.string = String(v);
                    lab.node.color = 4 == i ? color2 : color;
                    i++;
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    names_1_1 && !names_1_1.done && (_a = names_1.return) && _a.call(names_1);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
            idx++;
            this_1.addTouchEventListener(item, this_1.onClick2.bind(this_1));
        };
        var this_1 = this;
        try {
            for (var bags_1 = __values(bags), bags_1_1 = bags_1.next(); !bags_1_1.done; bags_1_1 = bags_1.next()) {
                var bag = bags_1_1.value;
                _loop_1(bag);
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                bags_1_1 && !bags_1_1.done && (_b = bags_1.return) && _b.call(bags_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
    }
    _ref44() {
        var e_5, _a;
        var money = Model.instance().money();
        var i = 0;
        try {
            for (var _b = __values(this._items2), _c = _b.next(); !_c.done; _c = _b.next()) {
                var node = _c.value;
                var lab = this.seekCompByName(cc.Label, 'label1', node);
                var item = this._bags2[i];
                var c = 0;
                var item2 = Model.instance().itemStore().item(item.id());
                item2 && (c = item.count());
                lab.string = String(c);
                var b = money < item.price();
                var color = b ? this._color3 : this._color1;
                var color2 = b ? this._color2 : this._color1;
                for (var i_1 = 0; i_1 < 3; i_1++)
                    this.seekNodeByName('label' + i_1, node).color = 4 == i_1 ? color2 : color;
                this.seekCompByName(cc.Label, 'label2', node).string = String(item.price());
                i++;
            }
        } catch (e_5_1) {
            e_5 = {
                error: e_5_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_5) throw e_5.error;
            }
        }
    }
    onClick2(sender, type) {
        if (1 == type) return;
        var tag = sender['tag2'];
        var item = this._items2[tag];
        switch (type) {
            case 0:
                var equip_1 = this._bags2[tag];
                item.getComponent(cc.Sprite).spriteFrame = this.bgimg;
                this._unHandle();
                this.scheduleOnce(
                    (this._handle = () => {
                        this._handle = void 0;
                        item.getComponent(cc.Sprite).spriteFrame = null;
                        this.addLayer(Instance.LAYER.ItemLayer, equip_1);
                    }),
                    1,
                );
                break;
            case 2:
                if (this._handle) {
                    item.getComponent(cc.Sprite).spriteFrame = null;
                    this._unHandle();
                    var item3_1 = this._bags2[tag];
                    var count = Model.instance().itemTotal(item3_1).tn;
                    var n = Instance.range(
                        Math.floor(Model.instance().money() / item3_1.price()),
                        0,
                        Math.max(0, 99 - count),
                    );
                    var id = this._data['unit_id'];
                    if (n < 1) {
                        var info =
                            '&' +
                            id +
                            '\n' +
                            item3_1.name() +
                            '数量已达上限，\n无法继续买入。';
                        this.addLayer(Hall.LAYER.DialogueLayer, {
                            txt: info,
                        });
                    } else {
                        this._curItem = item3_1;
                        var info =
                            '&' +
                            id +
                            '\n1个' +
                            item3_1.name() +
                            '需要' +
                            item3_1.price() +
                            '。\n要买进吗？';
                        this.addLayer(Hall.LAYER.DialogueLayer, {
                            flag: 0,
                            txt: info,
                        });
                        this.addLayer(Instance.LAYER.MsgBox3, {
                            lab0: '买进',
                            txt: '买进数(1 - %d)：',
                            count: n,
                            func: (sel) => {
                                this.removeLayer(Hall.LAYER.DialogueLayer);
                                if (0 != sel) {
                                    this.playSoundEffect(Config.SOUND_INDEX.PUSH_STORE);
                                    Model.instance().addMoney(-item3_1.price() * sel);
                                    var item_1 = new Item(item3_1.id(), 1, sel);
                                    Model.instance().itemStore().push(item_1);
                                    this._ref44();
                                }
                            },
                        });
                    }
                }
                break;
            case 3:
                if (this._handle) {
                    this._unHandle();
                    item.getComponent(cc.Sprite).spriteFrame = null;
                }
        }
    }
    clickItem(item3) {
        if (Model.instance().money() < item3.price()) return;
        var id = this._data['unit_id'];
        var info =
            '&' +
            id +
            '\nLv.' +
            item3.lv() +
            ' ' +
            item3.name() +
            '的价格是' +
            item3.price() +
            '。\n要买进吗？';
        this.addLayer(Hall.LAYER.DialogueLayer, {
            flag: 0,
            txt: info,
        });
        this.addLayer(Instance.LAYER.MsgBox2, (sel) => {
            this.removeLayer(Hall.LAYER.DialogueLayer);
            if (0 == sel)
                do {
                    var lv = this._unit.canEquip(item3);
                    if (0 != lv) {
                        if (-1 == lv) {
                            this.cmdToast('"' + this._unit.name() + '"无法装备"' + item3.name() + '"');
                            break;
                        }
                        this.cmdToast(
                            '"' +
                                this._unit.name() +
                                '"等级需到达(' +
                                lv +
                                ')级，才能装备"' +
                                item3.name() +
                                '"',
                        );
                        break;
                    }
                    Model.instance().addMoney(-item3.price());
                    this.playSoundEffect(Config.SOUND_INDEX.PUSH_STORE);
                    var item = new Item(item3.id(), item3.lv());
                    this._unit.equipItem(item, item3.category(), 1);
                    this.refUnitInfo();
                    this._ref();
                } while (false);
        });
    }
    equip(type, tag) {
        if (2 != type) return;
        var item = this._unit.equip(tag);
        item && this.addLayer(Instance.LAYER.ItemLayer, item);
    }
    sel(sel) {
        var e_6, _a;
        if (this._sel == sel) return;
        this._sel = sel;
        var i = 0;
        try {
            for (var _b = __values(this._panels), _c = _b.next(); !_c.done; _c = _b.next()) {
                var panel = _c.value;
                panel.active = i == sel;
                this._btns[i].interactable = i != sel;
                i++;
            }
        } catch (e_6_1) {
            e_6 = {
                error: e_6_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_6) throw e_6.error;
            }
        }
        1 != sel || this._bags2 || this._initList(this._data['item_ids']);
    }
    refItem(unit, index, info, node) {
        var e_7, _a;
        var b = 0 == this._unit.canEquip(info);
        var money = Model.instance().money();
        var vals = Model.instance().itemTotal(info);
        var ary = [info.name(), info.name_property(), info.lv(), vals.cn, vals.tn, info.price()];
        var b2 = money >= info.price();
        var i = 0;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var v = ary_1_1.value;
                var lab = this.seekCompByName(cc.Label, 'label' + i, node);
                lab.string = String(v);
                do {
                    if (6 == i) {
                        lab.node.color = b2 ? this._color1 : this._color2;
                        break;
                    }
                    lab.node.color = b && b2 ? this._color1 : this._color3;
                } while (false);
                i++;
            }
        } catch (e_7_1) {
            e_7 = {
                error: e_7_1,
            };
        } finally {
            try {
                ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
            } finally {
                if (e_7) throw e_7.error;
            }
        }
    }
    @property(cc.Node)
    item2: any;
}
export default BuyLayer;
