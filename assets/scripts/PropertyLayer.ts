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
class PropertyLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._panel = [];
        this._btns = [];
        this._flag = 0;
        this._nodePools = [];
    }
    releaseSelf() {
        var e_1, _a;
        try {
            for (var _b = __values(this._nodePools), _c = _b.next(); !_c.done; _c = _b.next()) {
                var nodes = _c.value;
                nodes.clear();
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
    onCreate() {
        var e_2, _a;
        this._setBg('bg');
        for (var i_1 = 0; i_1 < 2; i_1++) this._nodePools.push(new cc.NodePool());
        var bg = this.seekNodeByName('bg');
        this._contents = [];
        for (var i = 0; i < 2; i++) {
            var panel = this.seekNodeByName('panel' + i, bg);
            this._panel.push(panel);
            var content = this.seekNodeByName('scrollview/view/content', panel);
            this._contents.push(content);
            try {
                for (var _b = ((e_2 = void 0), __values(content.children)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var item = _c.value;
                    this.addTouchEventListener(item, this._onEquipOnClick.bind(this));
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
        }
        this.addTouchEventListener(this.seekNodeByName('Panel_cancel'), (sender, type) => {
            if (2 != type) return;
            this.removeFromParent();
        });
        for (var i = 0; i < 3; i++) {
            var btn = this.seekCompByName(cc.Button, 'button' + i, bg);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                2 == tag ? this.removeFromParent() : this._currentSel(tag);
            });
            this._btns.push(btn);
        }
        this._currentSel(0);
    }
    _onEquipOnClick(sender, type) {
        if (2 != type) return;
        var item = sender['tag2'];
        this.addLayer(Instance.LAYER.ItemLayer, item);
    }
    _currentSel(sel) {
        var _loop_1 = () => {
            if (this_1._sel == sel) return 'break';
            this_1._sel = sel;
            for (var i = 0; i < 2; i++) {
                this_1._btns[i].interactable = sel != i;
                this_1._panel[i].active = sel == i;
            }
            var v = 1 << sel;
            if (this_1._flag & v) return 'break';
            this_1._flag |= v;
            var content = this_1._contents[sel];
            while (content.children.length > 0) this_1._nodePools[sel].put(content.children[0]);
            var is = Model.instance().itemStore();
            if (0 == sel) {
                var items_1 = is.allItem(
                    Config.ITEM_CATEGORY_FLAG.WEAPONS |
                        Config.ITEM_CATEGORY_FLAG.ARMOR |
                        Config.ITEM_CATEGORY_FLAG.AUXILIARY,
                );
                var idx_1 = 0;
                var item_1;
                this_1.fastInitList(items_1, 5, (iter) => {
                    var _loop_2 = () => {
                        var t = iter.category();
                        if (t == Config.ITEM_CATEGORY.PROPERTY) return 'break';
                        if (this._nodePools[sel].size() > 0) item_1 = this._nodePools[sel].get();
                        else {
                            item_1 = cc.instantiate(item_1);
                            this.addTouchEventListener(item_1, this._onEquipOnClick.bind(this));
                        }
                        item_1.parent = this._contents[sel];
                        item_1['tag2'] = iter;
                        var lv = '---';
                        var value = void 0;
                        switch (iter.category()) {
                            case Config.ITEM_CATEGORY.WEAPONS:
                            case Config.ITEM_CATEGORY.ARMOR:
                                lv = iter.lv();
                                value = iter.intro_add_attr();
                                break;
                            case Config.ITEM_CATEGORY.AUXILIARY:
                                value = '';
                        }
                        var exp = iter.exp();
                        var EXP_LIMIT = Model.EXP_LIMIT;
                        var sn = iter.name_skills() || '无';
                        var ary = [
                            iter.name(),
                            '仓库',
                            iter.name_property(),
                            lv,
                            exp >= EXP_LIMIT ? 'MAX' : exp,
                        ];
                        var labels = [];
                        for (var i_2 = 0; i_2 < 5; i_2++) {
                            var label = this.seekCompByName(cc.Label, 'label' + i_2, item_1);
                            label.string = String(ary[i_2]);
                            labels.push(label);
                        }
                        var url = 'Global/texture/Item/' + iter.icon() + '-1';
                        var item2 = item_1;
                        this.loadByUrl(
                            (data) => {
                                if (data.err) return;
                                this.seekCompByName(cc.Sprite, 'box2/icon', item2).spriteFrame = data.ret;
                            },
                            url,
                            cc.SpriteFrame,
                        );
                        labels[4].node.color = exp >= EXP_LIMIT ? cc.color(0, 0, 192) : cc.color(0);
                        labels[1].node.color = '仓库' == labels[1].string ? cc.color(139, 33, 33) : cc.color(0);
                        idx_1++;
                    };
                    do {
                        var state_2 = _loop_2();
                        if ('break' === state_2) break;
                    } while (false);
                });
                return 'break';
            }
            var items = is.allItem(Config.ITEM_CATEGORY_FLAG.PROPERTY);
            var item;
            var idx = 0;
            this_1.fastInitList(items, 5, (iter) => {
                var e_3, _a;
                if (this._nodePools[sel].size() > 0) item = this._nodePools[sel].get();
                else {
                    item = cc.instantiate(item);
                    this.addTouchEventListener(item, this._onEquipOnClick.bind(this));
                }
                item.parent = this._contents[sel];
                item['tag2'] = iter;
                var ary = [iter.name(), iter.count()];
                var i = 0;
                try {
                    for (
                        var ary_1 = ((e_3 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                        !ary_1_1.done;
                        ary_1_1 = ary_1.next()
                    ) {
                        var v_1 = ary_1_1.value;
                        this.seekCompByName(cc.Label, 'label' + i, item).string = String(ary[i]);
                        i++;
                    }
                } catch (e_3_1) {
                    e_3 = {
                        error: e_3_1,
                    };
                } finally {
                    try {
                        ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
                    } finally {
                        if (e_3) throw e_3.error;
                    }
                }
                var url = 'Global/texture/Item/' + iter.icon() + '-1';
                var item2 = item;
                this.loadByUrl(
                    (data) => {
                        if (data.err) return;
                        this.seekCompByName(cc.Sprite, 'box2/icon', item2).spriteFrame = data.ret;
                    },
                    url,
                    cc.SpriteFrame,
                );
                idx++;
            });
        };
        var this_1 = this;
        do {
            var state_1 = _loop_1();
            if ('break' === state_1) break;
        } while (false);
    }
}
export default PropertyLayer;
