import UILayer from './UILayer';
import * as Config from './Config';
import Instance from './Instance';
import Model from './Model';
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
class SellLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.bgimg = null;
        this._panel = [];
        this._btns = [];
        this._nodePools = [];
        this._contents = [];
        this._flag = 0;
    }
    onCreate(unit_id) {
        var e_1, _a;
        this._unit_id = unit_id;
        this._setBg('bg1');
        this._itemStore = Model.instance().itemStore();
        for (var i = 0; i < 2; i++) this._nodePools.push(new cc.NodePool());
        var ary = [this.seekNodeByName('Panel_cancel'), this.seekNodeByName('bg1/button7')];
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var node = ary_1_1.value;
                this.addTouchEventListener(node, this._cancelClick.bind(this));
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
        this.refMoney();
        for (var i = 0; i < 2; i++) {
            this._contents.push(this.seekNodeByName('bg1/box1/box' + i + '/scrollview/view/content'));
            this._panel.push(this.seekNodeByName('bg1/box1/box' + i));
            var btn = this.seekCompByName(cc.Button, 'bg1/box1/button' + i);
            this._btns.push(btn);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                this.sel(sender.node['tag2']);
            });
        }
        this.sel(0);
        this.addEventListener('INPUT_CHANGE', (n) => {
            var info =
                n +
                '个' +
                this._item.name() +
                '可卖' +
                this._item.sellPrice() * n +
                '。\n要卖掉吗？';
            var layer = this.getLayer(Hall.LAYER.DialogueLayer);
            layer.setTxt(info);
        });
    }
    onClick(sender, type) {
        if (1 == type) return;
        var items = 0 == this._sel ? this._items1 : this._items2;
        var bags = 0 == this._sel ? this._bags1 : this._bags2;
        var tag = sender['tag2'];
        var item = items[tag];
        switch (type) {
            case 0:
                var equip_1 = bags[tag];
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
                    var item3_1 = bags[tag];
                    var price1_1 = item3_1.sellPrice();
                    if (-1 == price1_1) return;
                    var idxx = this._unit_id;
                    var category = item3_1.category();
                    if (category == Config.ITEM_CATEGORY.WEAPONS || category == Config.ITEM_CATEGORY.ARMOR) {
                        var info =
                            '&' +
                            idxx +
                            '\nLv.' +
                            item3_1.lv() +
                            '的' +
                            item3_1.name() +
                            '可卖' +
                            price1_1 +
                            '。\n要卖掉吗？';
                        this.addLayer(Hall.LAYER.DialogueLayer, {
                            txt: info,
                            flag: 0,
                        });
                        this.addLayer(Instance.LAYER.MsgBox2, (sel) => {
                            this.removeLayer(Hall.LAYER.DialogueLayer);
                            do {
                                if (0 != sel) break;
                                this.playSoundEffect(Config.SOUND_INDEX.ADD_MONEY);
                                Model.instance().addMoney(price1_1);
                                this.refMoney();
                                this.dispatchEvent('ITEM_SELL', item3_1);
                                this._itemStore.del(item3_1);
                                this.initList(0);
                            } while (false);
                        });
                    } else {
                        this._item = item3_1;
                        var info =
                            '&' +
                            idxx +
                            '\n1个' +
                            item3_1.name() +
                            '可卖' +
                            price1_1 +
                            '。\n要卖掉吗？';
                        this.addLayer(Hall.LAYER.DialogueLayer, {
                            txt: info,
                            flag: 0,
                        });
                        this.addLayer(Instance.LAYER.MsgBox3, {
                            lab0: '卖出',
                            txt: '卖出数(1 - %d)：',
                            count: item3_1.count(),
                            func: (sel) => {
                                this.removeLayer(Hall.LAYER.DialogueLayer);
                                if (0 != sel) {
                                    this.playSoundEffect(Config.SOUND_INDEX.ADD_MONEY);
                                    Model.instance().addMoney(item3_1.sellPrice() * sel);
                                    this.refMoney();
                                    item3_1.addCount(-sel);
                                    item3_1.count() < 1 && this._itemStore.del(item3_1);
                                    this.initList(1);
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
    _unHandle() {
        if (this._handle) {
            this.unschedule(this._handle);
            this._handle = void 0;
        }
    }
    _cancelClick(sender, type) {
        if (2 != type) return;
        this.removeFromParent();
    }
    refMoney() {
        this.seekCompByName(cc.Label, 'bg1/box2/label').string = String(Model.instance().money());
    }
    sel(sel) {
        do {
            if (this._sel == sel) break;
            this._sel = sel;
            for (var i = 0; i < 2; i++) {
                this._panel[i].active = sel == i;
                this._btns[i].interactable = sel != i;
            }
            var v = 1 << sel;
            if (this._flag & v) break;
            this._flag |= v;
            this.initList(sel);
        } while (false);
    }
    initList(sel) {
        var _loop_1 = () => {
            while (this_1._contents[sel].children.length > 0)
                this_1._nodePools[sel].put(this_1._contents[sel].children[0]);
            if (0 == sel) {
                this_1._bags1 = Model.instance()
                    .itemStore()
                    .allItem(Config.ITEM_CATEGORY_FLAG.WEAPONS | Config.ITEM_CATEGORY_FLAG.ARMOR);
                if (this_1._bags1.length < 1) return 'break';
                this_1._bags1.sort(function (a, b) {
                    return a.id() - b.id();
                });
                var color1_1 = cc.color(0);
                var color2_1 = cc.color(100, 100, 100);
                this_1._items1 = [];
                var i_1 = 0;
                var item_1;
                this_1.fastInitList(this_1._bags1, 5, (bag) => {
                    var e_2, _a;
                    item_1 = 0 == i_1 ? this._nodePools[sel].get() : cc.instantiate(item_1);
                    item_1.parent = this._contents[sel];
                    item_1['tag2'] = i_1;
                    this.addTouchEventListener(item_1, this.onClick.bind(this));
                    this._items1.push(item_1);
                    var sp = this.seekCompByName(cc.Sprite, 'box2/icon', item_1);
                    this.loadByUrl(
                        function (data) {
                            if (data.err) return;
                            sp.spriteFrame = data.ret;
                        },
                        'Global/texture/Item/' + bag.icon() + '-1',
                        cc.SpriteFrame,
                    );
                    var price = bag.sellPrice();
                    var bb = -1 != price;
                    var exp = bag.exp();
                    var ary = [bag.name(), bag.name_property(), bag.lv(), 100 == exp ? 'MAX' : exp, bb ? price : '---'];
                    var color = bb ? color1_1 : color2_1;
                    var j = 0;
                    try {
                        for (
                            var ary_2 = ((e_2 = void 0), __values(ary)), ary_2_1 = ary_2.next();
                            !ary_2_1.done;
                            ary_2_1 = ary_2.next()
                        ) {
                            var v = ary_2_1.value;
                            var lab = this.seekCompByName(cc.Label, 'label' + j, item_1);
                            lab.string = String(v);
                            lab.node.color = color;
                            j++;
                        }
                    } catch (e_2_1) {
                        e_2 = {
                            error: e_2_1,
                        };
                    } finally {
                        try {
                            ary_2_1 && !ary_2_1.done && (_a = ary_2.return) && _a.call(ary_2);
                        } finally {
                            if (e_2) throw e_2.error;
                        }
                    }
                    i_1++;
                });
                return 'break';
            }
            this_1._bags2 = Model.instance().itemStore().allItem(Config.ITEM_CATEGORY_FLAG.PROPERTY);
            if (this_1._bags2.length < 1) return 'break';
            this_1._bags2.sort(function (a, b) {
                return a.id() - b.id();
            });
            var color1 = cc.color(0);
            var color2 = cc.color(100, 100, 100);
            this_1._items2 = [];
            var i = 0;
            var item;
            this_1.fastInitList(this_1._bags2, 5, (bag) => {
                var e_3, _a;
                item = 0 == i ? this._nodePools[sel].get() : cc.instantiate(item);
                item.parent = this._contents[sel];
                item['tag2'] = i;
                this.addTouchEventListener(item, this.onClick.bind(this));
                this._items2.push(item);
                var sp = this.seekCompByName(cc.Sprite, 'box2/icon', item);
                this.loadByUrl(
                    function (data) {
                        if (data.err) return;
                        sp.spriteFrame = data.ret;
                    },
                    'Global/texture/Item/' + bag.icon() + '-1',
                    cc.SpriteFrame,
                );
                var price = bag.sellPrice();
                var bb = -1 != price;
                var color = bb ? color1 : color2;
                var ary = [bag.name(), bag.count(), bb ? price : '---'];
                var j = 0;
                try {
                    for (
                        var ary_3 = ((e_3 = void 0), __values(ary)), ary_3_1 = ary_3.next();
                        !ary_3_1.done;
                        ary_3_1 = ary_3.next()
                    ) {
                        var v = ary_3_1.value;
                        var lab = this.seekCompByName(cc.Label, 'label' + j, item);
                        lab.string = String(v);
                        lab.node.color = color;
                        j++;
                    }
                } catch (e_3_1) {
                    e_3 = {
                        error: e_3_1,
                    };
                } finally {
                    try {
                        ary_3_1 && !ary_3_1.done && (_a = ary_3.return) && _a.call(ary_3);
                    } finally {
                        if (e_3) throw e_3.error;
                    }
                }
                i++;
            });
        };
        var this_1 = this;
        do {
            var state_1 = _loop_1();
            if ('break' === state_1) break;
        } while (false);
    }
    @property(cc.SpriteFrame)
    bgimg: any;
}
export default SellLayer;
