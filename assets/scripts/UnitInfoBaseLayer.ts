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
class unitInfoBaseLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
        this.bgimg = null;
        this._idx = 0;
        this._units = null;
        this._color1 = cc.color(0);
        this._color2 = cc.color(192, 0, 0);
        this._color3 = cc.color(100, 100, 100);
        this._nodePools = [];
    }
    releaseSelf() {
        var e_1, _a;
        try {
            for (var _b = __values(this._nodePools), _c = _b.next(); !_c.done; _c = _b.next()) {
                var node = _c.value;
                node.destroy();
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
        this.removeLayer(Hall.LAYER.UnitListLayer);
    }
    onCreate(data) {
        var e_2, _a;
        this._content = this.item.parent;
        this._units = Model.instance().units();
        var btn = this.seekNodeByName('bg1/button0');
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            if (this.hasLayer(Hall.LAYER.UnitListLayer)) {
                var layer = this.getLayer(Hall.LAYER.UnitListLayer);
                layer.node.active = true;
            } else {
                var p = this.convertToWorldSpaceAR(sender);
                var size = sender.getContentSize();
                p.y -= size.height / 2;
                this.addLayer(Hall.LAYER.UnitListLayer, {
                    pos: p,
                });
            }
        });
        var ary = [this.seekNodeByName('Panel_cancel'), this.seekNodeByName('bg1/button7')];
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var node = ary_1_1.value;
                this.addTouchEventListener(node, this._cancelClick.bind(this));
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
        for (var i = 0; i < 2; i++) {
            var node = this.seekNodeByName('bg1/button' + (5 + i));
            node['tag2'] = i;
            this.addTouchEventListener(node, (sender, type) => {
                if (2 != type) return;
                var tag = sender['tag2'];
                0 == tag ? this._idx-- : this._idx++;
                var len = this._units.length;
                this._idx = (this._idx + len) % len;
                this._unit = this._units[this._idx];
                this.refUnitInfo();
            });
        }
        var bg = this.seekNodeByName('bg1/scrollview/view/content');
        for (var i = 0; i < 3; i++) {
            var btn_1 = this.seekCompByName(cc.Button, 'bg' + i + '/box2', bg);
            btn_1.node['tag2'] = i;
            this.addTouchEventListener(btn_1, (sender, type) => {
                var tag = sender.node['tag2'];
                this.equip(type, tag);
            });
        }
        this._unit = this._units[this._idx];
        this.refUnitInfo();
        this.addEventListener('CHANGE_UNIT', (unit) => {
            var e_3, _a;
            if (!unit || unit == this._unit) return;
            this._unit = unit;
            this.refUnitInfo();
            var idx = 0;
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit2 = _c.value;
                    if (unit == unit2) break;
                    idx++;
                }
            } catch (e_3_1) {
                e_3 = {
                    error: e_3_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_3) throw e_3.error;
                }
            }
            this._idx = idx;
        });
        this.addTouchEventListener(this.item, this.onClick.bind(this));
    }
    onClick(sender, type) {
        if (1 == type) return;
        var tag = sender['tag2'];
        switch (type) {
            case 0:
                var equip_1 = this._bags[tag];
                sender.getComponent(cc.Sprite).spriteFrame = this.bgimg;
                this._unHandle();
                this.scheduleOnce(
                    (this._handle = () => {
                        this._handle = void 0;
                        sender.getComponent(cc.Sprite).spriteFrame = null;
                        this.addLayer(Instance.LAYER.ItemLayer, equip_1);
                    }),
                    1,
                );
                break;
            case 2:
                if (this._handle) {
                    sender.getComponent(cc.Sprite).spriteFrame = null;
                    this._unHandle();
                    var unit = this._unit;
                    var equip_2 = this._bags[tag];
                    if (!this.clickFront(equip_2)) break;
                    var ret = unit.canEquip(equip_2);
                    if (0 == ret) {
                        var ary1 = this._values(unit);
                        var category = equip_2.category();
                        var oldItem = unit.equipItem(equip_2, category, 2);
                        var ary2 = this._values(unit);
                        unit.equipItem(oldItem, category);
                        var values = [];
                        for (var i = 0; i < 8; i++) values.push(ary2[i] - ary1[i]);
                        this.addLayer(Hall.LAYER.EquipConfirmLayer, {
                            values: values,
                            func: () => {
                                this.clickItem(equip_2);
                            },
                        });
                    } else
                        -1 == ret
                            ? this.cmdToast('该部队无法装备"' + equip_2.name() + '"')
                            : this.cmdToast(
                                  '人物等级需(' +
                                      5 * ret +
                                      ')级才可装备"' +
                                      equip_2.name() +
                                      '"',
                              );
                }
                break;
            case 3:
                if (this._handle) {
                    this._unHandle();
                    sender.getComponent(cc.Sprite).spriteFrame = null;
                }
        }
    }
    clickFront(item) {
        return true;
    }
    clickItem(item3) {}
    equip(type, tag) {}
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
    _values(unit) {
        return [unit.hp(), unit.mp(), unit.att(), unit.spr(), unit.def1(), unit.cri(), unit.mor(), unit.mov()];
    }
    bags() {
        return;
    }
    _ref() {
        this.m_manager.removeCmdByTarget(this);
        var cs = this._content.children;
        var n = cs.length;
        for (var i = n - 1; i >= 0; i--) {
            var node = cs[i];
            if (!node) continue;
            if (-1 != this._nodePools.indexOf(node)) continue;
            node.removeFromParent(false);
            this._nodePools.push(node);
        }
        var index = 0;
        var unit = this._unit;
        this._bags = this.bags();
        this._bags.sort((a, b) => {
            var v1 = 0 == this._unit.canEquip(a) ? 0 : 1;
            var v2 = 0 == this._unit.canEquip(b) ? 0 : 1;
            if (v1 != v2) return v1 - v2;
            var price1 = -1 == a.price() ? 0 : 1;
            var price2 = -1 == b.price() ? 0 : 1;
            if (price1 != price2) return price1 - price2;
            var c1 = a.category();
            var c2 = b.category();
            if (c1 != c2) return c1 - c2;
            return b.id() - a.id();
        });
        this.fastInitList(this._bags, 5, (item1) => {
            if (item1.count() < 1) return;
            var item;
            if (this._nodePools.length > 0) {
                item = this._nodePools.shift();
                item.parent = this._content;
                item.active = true;
            } else {
                item = cc.instantiate(this.item);
                item.parent = this._content;
                this.addTouchEventListener(item, this.onClick.bind(this));
            }
            this.loadByUrl(
                (data) => {
                    if (data.err) return;
                    var sp = this.seekCompByName(cc.Sprite, 'box2/icon', item);
                    sp.spriteFrame = data.ret;
                },
                'Global/texture/Item/' + item1.icon() + '-1',
                cc.SpriteFrame,
            );
            this.refItem(unit, index, item1, item);
            item['tag2'] = index++;
        });
    }
    refItem(unit, index, info, node) {}
    refUnitInfo() {
        var unit = this._unit;
        this._ref();
        var bg = this.seekNodeByName('bg1/scrollview/view/content');
        this.seekCompByName(cc.Label, 'bg1/button0/label0').string = unit.name();
        this.seekCompByName(cc.Label, 'bg1/button0/label1').string = unit.armName();
        this.seekCompByName(cc.Label, 'box1/label0', bg).string = unit.name();
        this.seekCompByName(cc.Label, 'box1/label1', bg).string = unit.armName();
        this.seekCompByName(cc.Label, 'box1/label2', bg).string = String(unit.lv());
        var bar = this.seekCompByName(cc.ProgressBar, 'box1/progressBar', bg);
        var EXP_LIMIT = Model.EXP_LIMIT;
        bar.progress = unit.exp() / EXP_LIMIT;
        this.seekCompByName(cc.Label, 'label', bar.node).string = unit.exp() + '/' + EXP_LIMIT;
        var ary = this._values(unit);
        for (var i = 0; i < 8; i++) {
            var lab = this.seekCompByName(cc.Label, 'box1/bg' + i + '/label', bg);
            lab.string = String(ary[i]);
        }
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                var face = this.seekCompByName(cc.Sprite, 'box1/face', bg);
                face.spriteFrame = data.ret;
            },
            'Global/texture/Head/' + Model.instance().unitData(unit.id(), Config.UNIT_ATTR_NAME.FACE),
            cc.SpriteFrame,
        );
        var _loop_1 = (i) => {
            var e_4, _a;
            var equip = unit.equip(i);
            var bg1 = this_1.seekNodeByName('bg' + i, bg);
            var visible = false;
            if (equip) {
                visible = true;
                var ary_3 = void 0;
                ary_3 = [equip.name(), equip.lv()];
                var progressBar = this_1.seekCompByName(cc.ProgressBar, 'progressBar', bg1);
                progressBar.node.active = true;
                var EXP_LIMIT_1 = Model.EXP_LIMIT;
                var exp = equip.exp();
                progressBar.progress = exp / EXP_LIMIT_1;
                var lab = this_1.seekCompByName(cc.Label, 'label', progressBar.node);
                lab.string = exp == EXP_LIMIT_1 ? 'MAX' : equip.exp() + '/' + EXP_LIMIT_1;
                var j = 0;
                try {
                    for (
                        var ary_2 = ((e_4 = void 0), __values(ary_3)), ary_2_1 = ary_2.next();
                        !ary_2_1.done;
                        ary_2_1 = ary_2.next()
                    ) {
                        var val = ary_2_1.value;
                        var lab_1 = this_1.seekCompByName(cc.Label, 'label' + j, bg1);
                        lab_1.node.active = true;
                        lab_1.string = String(ary_3[j]);
                        j++;
                    }
                } catch (e_4_1) {
                    e_4 = {
                        error: e_4_1,
                    };
                } finally {
                    try {
                        ary_2_1 && !ary_2_1.done && (_a = ary_2.return) && _a.call(ary_2);
                    } finally {
                        if (e_4) throw e_4.error;
                    }
                }
                this_1.loadByUrl(
                    (data) => {
                        if (data.err) return;
                        var sp = this.seekCompByName(cc.Sprite, 'box2/icon', bg1);
                        sp.node.active = true;
                        sp.spriteFrame = data.ret;
                    },
                    'Global/texture/Item/' + equip.icon() + '-1',
                    cc.SpriteFrame,
                );
            } else {
                this_1.seekCompByName(cc.Label, 'label0', bg1).string = '无';
                this_1.seekNodeByName('box2/icon', bg1).active = false;
                this_1.seekNodeByName('progressBar', bg1).active = false;
                for (var j = 0; j < 2; j++) this_1.seekNodeByName('label' + j, bg1).active = false;
            }
            for (var j = 0; j < 2; j++) this_1.seekNodeByName('label_' + j, bg1).active = visible;
        };
        var this_1 = this;
        for (var i = 0; i < 3; i++) _loop_1(i);
    }
    @property(cc.Node)
    item: any;
    @property(cc.SpriteFrame)
    bgimg: any;
}
export default unitInfoBaseLayer;
