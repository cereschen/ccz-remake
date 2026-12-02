import BattleUnit from './BattleUnit';
import UILayer from './UILayer';
import UserDefault from './UserDefault';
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
class StartBattleLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item1 = null;
        this.item2 = null;
        this.nodes = [];
        this.content = null;
        this._selunits = [];
        this._units = {};
        this._fights = new Set();
        this._string = '出阵武将 - %d/%d';
        this._units2 = [];
    }
    _touchBegin(id) {
        this._unHandle();
        this.scheduleOnce(
            (this._handle = () => {
                var e_1, _a;
                this._handle = void 0;
                var units = this._units2;
                var index = 0;
                try {
                    for (
                        var units_1 = __values(units), units_1_1 = units_1.next();
                        !units_1_1.done;
                        units_1_1 = units_1.next()
                    ) {
                        var r = units_1_1.value;
                        if (r.id() == id) break;
                        index++;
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
                this.addLayer(Instance.LAYER.UnitInfoLayer, {
                    index: index,
                    units: units,
                    flag: 0,
                });
            }),
            1,
        );
    }
    _onClick(sender, type) {
        var id = sender['tag2'];
        switch (type) {
            case 0:
                this._refInfo(id);
                this._touchBegin(id);
                break;
            case 2:
                if (this._handle) {
                    this._unHandle();
                    if (this._mastFights.has(id)) break;
                    this._fights.has(id) ? this._cancel(id) : this._fight(id);
                }
                break;
            case 3:
                this._unHandle();
        }
    }
    _sel(idx) {
        if (this._selidx == idx) return;
        this._selidx = idx;
        UserDefault.getInstance().setIntegerForKey('BATTLE_SORT', idx);
        var names = [
            '部队属性',
            '攻击力',
            '精神力',
            '防御力',
            '等级',
        ];
        this._btnLabel.string = names[idx];
    }
    _sort(tag) {
        var units = this._units2;
        switch (tag) {
            case 0:
                units.sort(function (a, b) {
                    var v1 = a.arm();
                    var v2 = b.arm();
                    if (v1 != v2) return v1 - v2;
                    return a.id() - b.id();
                });
                break;
            case 1:
                units.sort(function (a, b) {
                    var v1 = a.att();
                    var v2 = b.att();
                    if (v1 != v2) return v2 - v1;
                    return a.id() - b.id();
                });
                break;
            case 2:
                units.sort(function (a, b) {
                    var v1 = a.spr();
                    var v2 = b.spr();
                    if (v1 != v2) return v2 - v1;
                    return a.id() - b.id();
                });
                break;
            case 3:
                units.sort(function (a, b) {
                    var v1 = a.def1();
                    var v2 = b.def1();
                    if (v1 != v2) return v2 - v1;
                    return a.id() - b.id();
                });
                break;
            case 4:
                units.sort(function (a, b) {
                    var v1 = a.lv();
                    var v2 = b.lv();
                    if (v1 != v2) return v2 - v1;
                    return a.id() - b.id();
                });
        }
        return units;
    }
    releaseSelf() {
        this.removeLayer(Hall.LAYER.BattleViewLayer);
    }
    max() {
        return this._max;
    }
    onCreate(data) {
        var e_2, _a, e_3, _b, e_4, _c, e_5, _d, e_6, _e;
        this._setBg('bg');
        var flag = 0;
        data.hasOwnProperty('flag') && (flag = data.flag);
        var bg = this.seekNodeByName('bg');
        this._label = this.seekCompByName(cc.Label, 'label2', bg);
        var btn = this.seekCompByName(cc.Button, 'button1_0', bg);
        this._btnLabel = this.seekCompByName(cc.Label, 'Background/Label', btn.node);
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            var p = this.convertToWorldSpaceAR(btn.node);
            var size = btn.node.getContentSize();
            p.y -= size.height / 2;
            this.addLayer(Hall.LAYER.BattleSortLayer, {
                pos: p,
                func: (tag) => {
                    var e_7, _a;
                    this._sel(tag);
                    var units = this._sort(tag);
                    var parent = this.item1.parent;
                    parent.removeAllChildren(false);
                    try {
                        for (
                            var units_3 = __values(units), units_3_1 = units_3.next();
                            !units_3_1.done;
                            units_3_1 = units_3.next()
                        ) {
                            var unit = units_3_1.value;
                            var item = this._units[String(unit.id())];
                            parent.addChild(item);
                        }
                    } catch (e_7_1) {
                        e_7 = {
                            error: e_7_1,
                        };
                    } finally {
                        try {
                            units_3_1 && !units_3_1.done && (_a = units_3.return) && _a.call(units_3);
                        } finally {
                            if (e_7) throw e_7.error;
                        }
                    }
                },
            });
        });
        var btn2 = this.seekCompByName(cc.Button, 'button1_1', bg);
        this.addTouchEventListener(btn2, (sender, type) => {
            if (2 != type) return;
            this.dispatchEvent('AUTO_DEPLOY');
        });
        this.addEventListener('AUTO_DEPLOY_OVER', (ids) => {
            var e_8, _a, e_9, _b;
            var ids2 = [];
            try {
                for (var _c = __values(this._fights), _d = _c.next(); !_d.done; _d = _c.next()) {
                    var id = _d.value;
                    if (this._mastFights.has(id)) continue;
                    ids2.push(id);
                }
            } catch (e_8_1) {
                e_8 = {
                    error: e_8_1,
                };
            } finally {
                try {
                    _d && !_d.done && (_a = _c.return) && _a.call(_c);
                } finally {
                    if (e_8) throw e_8.error;
                }
            }
            for (var i = ids2.length - 1; i >= 0; i--) {
                var id = ids2[i];
                if (this._mastFights.has(id)) continue;
                this._cancel(id);
            }
            try {
                for (var ids_1 = __values(ids), ids_1_1 = ids_1.next(); !ids_1_1.done; ids_1_1 = ids_1.next()) {
                    var id = ids_1_1.value;
                    this._fight(id);
                }
            } catch (e_9_1) {
                e_9 = {
                    error: e_9_1,
                };
            } finally {
                try {
                    ids_1_1 && !ids_1_1.done && (_b = ids_1.return) && _b.call(ids_1);
                } finally {
                    if (e_9) throw e_9.error;
                }
            }
        });
        var el = data.enterLimit;
        var min = el[0];
        var max = el[1];
        var enabled = el[2];
        var disabled = el[3];
        enabled || (enabled = []);
        disabled || (disabled = []);
        this._func = data.func;
        this._mastFights = new Set();
        this._max = Math.floor(max);
        this._min = Math.max(1, 2 * Math.floor(this._max / 3));
        if (1 & flag) {
            btn2.node.active = false;
            this.seekNodeByName('bg/button2').active = false;
        } else this._mastFights.add(0);
        var units4 = Model.instance().units();
        0 == enabled.length && this._refInfo(units4[0].id());
        try {
            for (
                var enabled_1 = __values(enabled), enabled_1_1 = enabled_1.next();
                !enabled_1_1.done;
                enabled_1_1 = enabled_1.next()
            ) {
                var v = enabled_1_1.value;
                this._mastFights.add(v);
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                enabled_1_1 && !enabled_1_1.done && (_a = enabled_1.return) && _a.call(enabled_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        var dountFights = new Set();
        try {
            for (
                var disabled_1 = __values(disabled), disabled_1_1 = disabled_1.next();
                !disabled_1_1.done;
                disabled_1_1 = disabled_1.next()
            ) {
                var v = disabled_1_1.value;
                this._mastFights.delete(v);
                dountFights.add(v);
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                disabled_1_1 && !disabled_1_1.done && (_b = disabled_1.return) && _b.call(disabled_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
        this._mastJoin = [];
        this._mastFights.has(0) && this._mastJoin.push(0);
        try {
            for (
                var enabled_2 = __values(enabled), enabled_2_1 = enabled_2.next();
                !enabled_2_1.done;
                enabled_2_1 = enabled_2.next()
            ) {
                var v = enabled_2_1.value;
                if (!this._mastFights.has(v)) continue;
                this._mastJoin.push(v);
            }
        } catch (e_4_1) {
            e_4 = {
                error: e_4_1,
            };
        } finally {
            try {
                enabled_2_1 && !enabled_2_1.done && (_c = enabled_2.return) && _c.call(enabled_2);
            } finally {
                if (e_4) throw e_4.error;
            }
        }
        try {
            for (
                var units4_1 = __values(units4), units4_1_1 = units4_1.next();
                !units4_1_1.done;
                units4_1_1 = units4_1.next()
            ) {
                var unit3 = units4_1_1.value;
                if (dountFights.has(unit3.id())) continue;
                this._units2.push(unit3);
            }
        } catch (e_5_1) {
            e_5 = {
                error: e_5_1,
            };
        } finally {
            try {
                units4_1_1 && !units4_1_1.done && (_d = units4_1.return) && _d.call(units4_1);
            } finally {
                if (e_5) throw e_5.error;
            }
        }
        var idx = UserDefault.getInstance().getIntegerForKey('BATTLE_SORT', 0);
        var units = this._sort(idx);
        this._sel(idx);
        var count = units.length;
        var first = true;
        var _loop_1 = (unit) => {
            var item;
            if (first) {
                item = this_1.item1;
                first = false;
            } else {
                item = cc.instantiate(this_1.item1);
                item.parent = this_1.item1.parent;
            }
            item['tag2'] = unit.id();
            this_1._units[String(unit.id())] = item;
            var sp = this_1.seekCompByName(cc.Sprite, 'testet', item);
            this_1._mastFights.has(unit.id())
                ? (sp.node.color = cc.color(127, 127, 127))
                : (sp.node.color = cc.color(255, 255, 255));
            this_1.addTouchEventListener(item, this_1._onClick.bind(this_1));
            var lab1 = this_1.seekCompByName(cc.Label, 'label0', item);
            lab1.string = String(unit.lv());
            var lab2 = this_1.seekCompByName(cc.Label, 'label1', item);
            lab2.string = unit.name(false);
            var url = 'Global/texture/Unit_mov/' + BattleUnit.countBattleAvatar(unit, Config.UNIT_TYPE.MINE);
            this_1.loadByUrl(
                (data3) => {
                    if (data3.err) return;
                    var node1 = this.seekNodeByName('testet', item);
                    var sp3 = node1.getComponent(cc.Sprite);
                    sp3.sizeMode = cc.Sprite.SizeMode.CUSTOM;
                    sp3.type = cc.Sprite.Type.SIMPLE;
                    sp3.trim = false;
                    var sa = data3.ret;
                    sp3.spriteFrame = new cc.SpriteFrame(
                        sa,
                        cc.rect(0, 301, 48, 48),
                        false,
                        cc.v2(0, 0),
                        cc.rect(0, 0, 48, 48),
                    );
                    count--;
                    0 == count && this._nextCreate();
                },
                url,
                cc.Texture2D,
            );
        };
        var this_1 = this;
        try {
            for (
                var units_2 = __values(units), units_2_1 = units_2.next();
                !units_2_1.done;
                units_2_1 = units_2.next()
            ) {
                var unit = units_2_1.value;
                _loop_1(unit);
            }
        } catch (e_6_1) {
            e_6 = {
                error: e_6_1,
            };
        } finally {
            try {
                units_2_1 && !units_2_1.done && (_e = units_2.return) && _e.call(units_2);
            } finally {
                if (e_6) throw e_6.error;
            }
        }
        for (var i = 0; i < 3; i++) {
            var btn_1 = this.seekNodeByName('bg/button' + i);
            0 == i && (this._okbtn = btn_1.getComponent(cc.Button));
            btn_1['tag2'] = i;
            this.addTouchEventListener(btn_1, (sender, type) => {
                var e_10, _a;
                if (2 != type) return;
                var tag = sender['tag2'];
                if (2 == tag)
                    do {
                        var layer = this.getLayer(Hall.LAYER.BattleViewLayer);
                        if (layer) {
                            layer.node.active = !layer.node.active;
                            break;
                        }
                        var hall = this.getLayer(Hall.LAYER.HallLayer);
                        this.addLayer(Hall.LAYER.BattleViewLayer, hall.battlePos());
                    } while (false);
                else {
                    this.removeFromParent();
                    if (0 == tag) {
                        var arys = [];
                        try {
                            for (
                                var _b = ((e_10 = void 0), __values(this._selunits)), _c = _b.next();
                                !_c.done;
                                _c = _b.next()
                            ) {
                                var info = _c.value;
                                var id = info[1];
                                if (-1 == id) break;
                                if (this._mastFights.has(id)) continue;
                                arys.push(id);
                            }
                        } catch (e_10_1) {
                            e_10 = {
                                error: e_10_1,
                            };
                        } finally {
                            try {
                                _c && !_c.done && (_a = _b.return) && _a.call(_b);
                            } finally {
                                if (e_10) throw e_10.error;
                            }
                        }
                        var ary2 = this._mastJoin.concat(arys);
                        this._func(ary2);
                    } else this._func();
                }
            });
        }
        this._refBtn();
        this.addEventListener('BATTLE_VIEW_INIT_OVER', () => {
            this._dispunitChange();
        });
        this.addEventListener('UNIT_EQUIP_CHANGE', (id) => {
            if (this._curunit && id != this._curunit.id()) return;
            this._refInfo(id);
        });
        for (var i = 0; i < 3; i++) {
            var btn_2 = this.seekCompByName(cc.Button, 'node' + i + '/bg/Item_4-1', this.content);
            btn_2.node['tag2'] = i;
            this.addTouchEventListener(btn_2, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                if (!this._curunit) return;
                var item = this._curunit.equip(tag);
                if (!item) return;
                this.addLayer(Instance.LAYER.ItemLayer, item);
            });
        }
    }
    _refInfo(id) {
        var e_11, _a, e_12, _b;
        var unit = Model.instance().unit(id);
        this._curunit = unit;
        var ary1 = [unit.name(), unit.armName()];
        var i = 0;
        try {
            for (var ary1_1 = __values(ary1), ary1_1_1 = ary1_1.next(); !ary1_1_1.done; ary1_1_1 = ary1_1.next()) {
                var v = ary1_1_1.value;
                this.seekCompByName(cc.Label, 'bg/label' + i).string = String(v);
                i++;
            }
        } catch (e_11_1) {
            e_11 = {
                error: e_11_1,
            };
        } finally {
            try {
                ary1_1_1 && !ary1_1_1.done && (_a = ary1_1.return) && _a.call(ary1_1);
            } finally {
                if (e_11) throw e_11.error;
            }
        }
        ary1 = [
            unit.lv(),
            unit.exp(),
            unit.hp(),
            unit.mp(),
            unit.wl(),
            unit.ts(),
            unit.zl(),
            unit.mj(),
            unit.yq(),
            unit.att(),
            unit.spr(),
            unit.def1(),
            unit.cri(),
            unit.mor(),
            unit.mov(),
        ];
        i = 0;
        var bg = this.seekNodeByName('box1', this.content);
        try {
            for (var ary1_2 = __values(ary1), ary1_2_1 = ary1_2.next(); !ary1_2_1.done; ary1_2_1 = ary1_2.next()) {
                var v = ary1_2_1.value;
                this.seekCompByName(cc.Label, 'label' + i, bg).string = String(v);
                i++;
            }
        } catch (e_12_1) {
            e_12 = {
                error: e_12_1,
            };
        } finally {
            try {
                ary1_2_1 && !ary1_2_1.done && (_b = ary1_2.return) && _b.call(ary1_2);
            } finally {
                if (e_12) throw e_12.error;
            }
        }
        var face = Model.instance().unitData(id, Config.UNIT_ATTR_NAME.FACE);
        var url = 'Global/texture/Head/' + face;
        var sp = this.seekCompByName(cc.Sprite, 'mask/face', bg);
        this.loadByUrl(
            function (data) {
                if (data.err) return;
                sp.spriteFrame = data.ret;
            },
            url,
            cc.SpriteFrame,
        );
        this._refEquips(this.content, unit);
    }
    _unHandle() {
        if (this._handle) {
            this.unschedule(this._handle);
            this._handle = void 0;
        }
    }
    _refEquips(panel, unit) {
        var ary;
        var _loop_2 = function () {
            var node = this_2.seekNodeByName('node' + i, panel);
            var item = unit.equip(i);
            ary = item ? [item.name(), item.lv(), item.exp(), item.icon()] : void 0;
            var b = void 0 != ary;
            for (var i_1 = 0; i_1 < 4; i_1++) {
                var lab = this_2.seekCompByName(cc.Label, 'label' + i_1, node);
                lab.node.active = b;
                if (i_1 < 2 && ary) {
                    lab.string = String(ary[i_1]);
                    continue;
                }
            }
            var p = this_2.seekCompByName(cc.ProgressBar, 'progressBar', node);
            var label = this_2.seekCompByName(cc.Label, 'label1', p.node);
            p.node.active = b;
            label.node.active = b;
            if (b) {
                var exp = ary[2];
                p.progress = exp / 100;
                var EXP_LIMIT = Model.EXP_LIMIT;
                if (exp == EXP_LIMIT) {
                    label.string = 'MAX';
                    label.node.color = cc.color(0, 0, 192);
                } else {
                    label.string = exp + '/' + EXP_LIMIT;
                    label.node.color = cc.color(0);
                }
            }
            var icon = this_2.seekCompByName(cc.Sprite, 'bg/Item_4-1', node);
            if (ary) {
                var idx = ary[3];
                this_2.loadByUrl(
                    function (data) {
                        if (data.err) return;
                        icon.spriteFrame = data.ret;
                    },
                    'Global/texture/Item/' + idx + '-1',
                    cc.SpriteFrame,
                );
            } else icon.spriteFrame = null;
        };
        var this_2 = this;
        for (var i = 0; i < 3; i++) _loop_2();
    }
    _nextCreate() {
        var e_13, _a;
        var min1 = this._mastFights.size;
        var first = true;
        var _loop_3 = (i) => {
            var item = void 0;
            if (first) {
                first = false;
                item = this_3.item2;
            } else {
                item = cc.instantiate(this_3.item2);
                item.parent = this_3.item2.parent;
            }
            item['tag2'] = i;
            this_3._selunits.push([item, -1]);
            var sp = this_3.seekCompByName(cc.Sprite, 'bg', item);
            var idx;
            idx = i < min1 ? 0 : i < this_3._min ? 1 : 2;
            sp.spriteFrame = this_3.nodes[idx];
            this_3.addTouchEventListener(item, (sender, type) => {
                var idx2 = sender['tag2'];
                var id = this._selunits[idx2][1];
                if (-1 == id) return;
                switch (type) {
                    case 0:
                        this._refInfo(id);
                        this._touchBegin(id);
                        break;
                    case 2:
                        if (this._handle) {
                            this._unHandle();
                            if (idx <= 0) break;
                            this._cancel(id);
                        }
                        break;
                    case 3:
                        this._unHandle();
                }
            });
        };
        var this_3 = this;
        for (var i = 0; i < this._max; i++) _loop_3(i);
        try {
            for (var _b = __values(this._mastFights), _c = _b.next(); !_c.done; _c = _b.next()) {
                var val = _c.value;
                this._fight(val, true);
            }
        } catch (e_13_1) {
            e_13 = {
                error: e_13_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_13) throw e_13.error;
            }
        }
    }
    _fight(id, mast) {
        var e_14, _a;
        void 0 === mast && (mast = false);
        try {
            for (var _b = __values(this._selunits), _c = _b.next(); !_c.done; _c = _b.next()) {
                var info = _c.value;
                if (-1 == info[1]) {
                    var node = info[0];
                    var sp = this.seekCompByName(cc.Sprite, 'testet', node);
                    mast
                        ? (sp.node.color = cc.color(127, 127, 127))
                        : this.playSoundEffect(Config.SOUND_INDEX.UNIT_SHOW);
                    var sp2 = this.seekCompByName(cc.Sprite, 'testet', this._units[String(id)]);
                    sp2.node.color = cc.color(127, 127, 127);
                    sp.spriteFrame = sp2.spriteFrame;
                    info[1] = id;
                    this._fights.add(id);
                    this._dispunitChange();
                    this._refBtn();
                    break;
                }
            }
        } catch (e_14_1) {
            e_14 = {
                error: e_14_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_14) throw e_14.error;
            }
        }
        if (!this._init) {
            this._refInfo(id);
            this._init = true;
        }
    }
    _refBtn() {
        var count = this._fights.size;
        var str = Instance.format(this._string, count, this._max);
        this._label.string = str;
        this._okbtn.interactable = count >= this._min;
    }
    _dispunitChange() {
        this.dispatchEvent('BATTLE_UNIT_N', this._fights.size);
    }
    _cancel(id) {
        var e_15, _a;
        var find = false;
        var idx = 0;
        try {
            for (var _b = __values(this._selunits), _c = _b.next(); !_c.done; _c = _b.next()) {
                var info_1 = _c.value;
                if (info_1[1] == id) {
                    var key = String(id);
                    var node = this._units[key];
                    var sp = this.seekCompByName(cc.Sprite, 'testet', node);
                    sp.node.color = cc.color(255, 255, 255);
                    this._fights.delete(id);
                    var sp2 = this.seekCompByName(cc.Sprite, 'testet', info_1[0]);
                    sp2.spriteFrame = null;
                    info_1[1] = -1;
                    this._dispunitChange();
                    find = true;
                    break;
                }
                idx++;
            }
        } catch (e_15_1) {
            e_15 = {
                error: e_15_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_15) throw e_15.error;
            }
        }
        if (!find) return;
        for (var i = idx; i < this._max - 1; i++) {
            var info1 = this._selunits[i];
            var info2 = this._selunits[i + 1];
            var sp1_1 = this.seekCompByName(cc.Sprite, 'testet', info1[0]);
            var sp2 = this.seekCompByName(cc.Sprite, 'testet', info2[0]);
            sp1_1.spriteFrame = sp2.spriteFrame;
            info1[1] = info2[1];
        }
        var info = this._selunits[this._max - 1];
        var sp1 = this.seekCompByName(cc.Sprite, 'testet', info[0]);
        sp1.spriteFrame = null;
        info[1] = -1;
        this._refBtn();
    }
    @property(cc.Node)
    item1: any;
    @property(cc.Node)
    item2: any;
    @property(cc.SpriteFrame)
    nodes: any;
    @property(cc.Node)
    content: any;
}
export default StartBattleLayer;
