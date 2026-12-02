import * as BattleConfg from './BattleConfg';
import BattleUnit from './BattleUnit';
import UIFrame from './UIFrame';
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
class UnitInfoLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._panels = [];
        this._btns = [];
        this._refControl = {};
        this.unitAnime = null;
    }
    releaseSelf() {
        this._nodePool.clear();
    }
    onCreate(data) {
        this._setBg('bg1');
        this._units = data.units;
        this._index = data.index;
        this._flag = data.flag;
        var panel = this.seekCompByName(cc.Button, 'Panel_cancel');
        this.addTouchEventListener(panel, (s, t) => {
            if (2 != t) return;
            this.removeFromParent();
        });
        for (var i = 0; i < 8; i++) {
            var btn = this.seekCompByName(cc.Button, 'bg1/button' + i);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                var idx = sender.node['tag2'];
                if (7 == idx) {
                    this.removeFromParent();
                    return;
                }
                if (idx < 5) this._changeSel(idx);
                else
                    switch (idx) {
                        case 5:
                            this._index--;
                            this._refUnit();
                            break;
                        case 6:
                            this._index++;
                            this._refUnit();
                    }
            });
            this._btns.push(btn);
            i < 5 && this._panels.push(this.seekNodeByName('bg1/panel' + i));
        }
        for (var i = 0; i < 3; i++) {
            var btn = this.seekCompByName(cc.Button, 'node' + i + '/bg/Item_4-1', this._panels[3]);
            btn.node['tag2'] = i;
            this.addTouchEventListener(btn, (sender, type) => {
                if (2 != type) return;
                var tag = sender.node['tag2'];
                var item = this._unit.equip(tag);
                if (!item) return;
                this.addLayer(Instance.LAYER.ItemLayer, item);
            });
        }
        this._magicContent = this.seekNodeByName('bg1/panel4/scrollview/view/content');
        this._nodePool = new cc.NodePool();
        while (true) {
            var cn = this._magicContent.children;
            if (cn.length < 1) break;
            var item = cn[0];
            this._nodePool.put(item);
            this.addTouchEventListener(item, this._onMagickClick.bind(this));
        }
        this._refUnit();
    }
    _onMagickClick(sender, type) {
        if (2 != type) return;
        var tag = sender['tag2'];
        var magics = this._battle_unit ? this._battle_unit.magics() : this._unit.magics();
        this.addLayer(Instance.LAYER.MagicLayer, magics[tag]);
    }
    _refUnit() {
        this._index < 0 && (this._index = this._units.length - 1);
        this._index = this._index % this._units.length;
        if (1 & this._flag) {
            this._battle_unit = this._units[this._index];
            this._unit = this._battle_unit.unit();
        } else this._unit = this._units[this._index];
        this.ref();
        this._refControl = {};
        var sel = this.m_ud.getIntegerForKey('unit_DEF_IDX', 0);
        this._changeSel(sel, true);
    }
    _changeSel(sel, force) {
        void 0 === force && (force = false);
        if (!force && sel == this._sel) return;
        this._sel = sel;
        this.m_ud.setIntegerForKey('unit_DEF_IDX', sel);
        for (var i = 0; i < 5; i++) {
            this._panels[i].active = i == sel;
            this._btns[i].interactable = i != sel;
        }
        if (!this._refControl.hasOwnProperty(String(sel))) {
            this._refControl[String(sel)] = 1;
            this['_ref' + sel](this._panels[sel]);
        }
    }
    ref() {
        var _content = this.seekNodeByName('bg1/scrollview/view/content');
        var _box1 = this.seekNodeByName('box1', _content);
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                var face = this.seekCompByName(cc.Sprite, 'face', _box1);
                face.spriteFrame = data.ret;
            },
            'Global/texture/Head/' + Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.FACE),
            cc.SpriteFrame,
        );
        this.seekCompByName(cc.Label, 'label0', _box1).string = this._unit.name();
        var label = this.seekCompByName(cc.Label, 'label1', _box1);
        var b;
        if (this._battle_unit) {
            var arys = ['[ 我军 ]', '[ 友军 ]', '[ 敌军 ]'];
            label.string = arys[Math.min(this._battle_unit.type(), Config.UNIT_TYPE.ENEMY)];
            b = this._battle_unit.type() == Config.UNIT_TYPE.MINE;
        } else {
            b = true;
            label.node.active = false;
        }
        var box1 = this.seekNodeByName('box1', _box1);
        box1.active = b;
        b && (this.seekCompByName(cc.Label, 'label', box1).string = String(Model.instance().money()));
        var bg = this.seekNodeByName('bg0', _box1);
        var ary = [this._unit.armName(), this._unit.lv()];
        for (var i = 0; i < 2; i++) this.seekCompByName(cc.Label, 'label' + i, bg).string = String(ary[i]);
        var EXP_LIMIT = Model.EXP_LIMIT;
        var p = this.seekCompByName(cc.ProgressBar, 'bar', bg);
        var exp = this._unit.exp();
        p.progress = exp / EXP_LIMIT;
        var lab = this.seekCompByName(cc.Label, 'label1', p.node);
        if (exp == EXP_LIMIT) {
            lab.string = 'MAX';
            lab.node.color = cc.color(0, 0, 192);
        } else lab.string = exp + '/' + EXP_LIMIT;
        var hp1, hp2;
        var mp1, mp2;
        if (this._battle_unit) {
            hp1 = this._battle_unit.hp_cur();
            hp2 = this._battle_unit.hp();
            mp1 = this._battle_unit.mp_cur();
            mp2 = this._battle_unit.mp();
        } else {
            hp1 = hp2 = this._unit.hp();
            mp1 = mp2 = this._unit.mp();
        }
        bg = this.seekNodeByName('bg1', _box1);
        p = this.seekCompByName(cc.ProgressBar, 'hp_bar', bg);
        p.progress = hp1 / hp2;
        this.seekCompByName(cc.Label, 'label1', p.node).string = hp1 + '/' + hp2;
        bg = this.seekNodeByName('bg1', _box1);
        p = this.seekCompByName(cc.ProgressBar, 'mp_bar', bg);
        p.progress = mp1 / mp2;
        this.seekCompByName(cc.Label, 'label1', p.node).string = mp1 + '/' + mp2;
        this.seekCompByName(cc.Label, 'bg2/label', _content).string = this._battle_unit
            ? this._battle_unit.stateInfo()
            : '正常';
        this.seekCompByName(cc.Label, 'bg3/label', _content).string = this._unit.skillIntro();
    }
    _ref0(panel) {
        var bg = this.seekNodeByName('scrollview/view/content', panel);
        var arys = [
            Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.WL),
            Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.TS),
            Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.ZL),
            Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.MJ),
            Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.YQ),
        ];
        for (var i = 0; i < 5; i++) this.seekCompByName(cc.Label, 'bg2/label' + i, bg).string = String(arys[i]);
        var lab = this.seekCompByName(cc.Label, 'label', panel);
        var b = !this._battle_unit || this._battle_unit.type() == Config.UNIT_TYPE.MINE;
        lab.node.active = b;
        if (b) {
            this._defLabStr || (this._defLabStr = lab.string);
            var v1 = this._unit.battle_n();
            var v2 = this._unit.retreatCount();
            lab.string = Instance.format(this._defLabStr, v1, v2);
        }
        lab = this.seekCompByName(cc.Label, 'bg1/label', bg);
        lab.string = Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.SKILL_INTRO) || '无';
        lab = this.seekCompByName(cc.Label, 'bg3/label', bg);
        lab.string = Model.instance().unitData(this._unit.id(), Config.UNIT_ATTR_NAME.INTRO) || '无';
    }
    _ref1(panel) {
        var e_1, _a;
        var ary = [
            this._unit.armName(),
            Model.instance().allItemExData()[
                Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.WEAPON_TYPE)
            ][String(Config.ITEM_ATTR_NAME.CLASS_NAME)],
            Model.instance().allItemExData()[
                Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.ARMOR_TYPE)
            ][String(Config.ITEM_ATTR_NAME.CLASS_NAME)],
        ];
        var bg0 = this.seekNodeByName('bg0/view/content', panel);
        var i = 0;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var v = ary_1_1.value;
                var label = this.seekCompByName(cc.Label, 'box1/label_' + i, bg0);
                label.string = String(v);
                i++;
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
        var t = ['D', 'C', 'B', 'B+', 'A', 'A+', 'S', 'S+', 'X', 'X+'];
        i = 0;
        var smft = this._unit.skill(Config.SKILL_TYPE.SMFT);
        for (var i_1 = Config.ARM_ATTR_NAME.ATT; i_1 <= Config.ARM_ATTR_NAME.MOR; i_1++) {
            var label = this.seekCompByName(cc.Label, 'box1/label_' + (i_1 + 3), bg0);
            var a1 = Model.instance().armData(this._unit.arm(), i_1);
            var a2 = this._unit._tx(i_1);
            smft && (a2 = Math.max(smft.v, a2));
            var v1 = t[a1 - 1];
            var v2 = t[a2 - 1];
            var str_1 = ' (' + v1 + ')';
            a1 != a2 && (str_1 = str_1 + (a1 < a2 ? '↑' : '↓') + v2);
            label.string = str_1;
        }
        var ydl;
        ydl = this._battle_unit ? this._battle_unit.mov() : this._unit.mov();
        this.seekCompByName(cc.Label, 'box1/label_8', bg0).string = ydl;
        this.seekCompByName(cc.Label, 'box2/label', bg0).string =
            Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.SKILL_INTRO) || '无';
        var str = Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.INTRO);
        this._unit.isMine() && this._unit.canUpgreadArm() > 0 && (str += ' (可升级兵种)');
        this.seekCompByName(cc.Label, 'box3/label', bg0).string = str;
        var hitarea = (this._battle_unit ? this._battle_unit.hitareaIdx() : this._unit.hitarea()) + 1;
        var url = 'Global/texture/Hitarea/' + hitarea + '-1';
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'box1/img', bg0).spriteFrame = data.ret;
            },
            url,
            cc.SpriteFrame,
        );
        var avatar;
        avatar = this._battle_unit
            ? this._battle_unit.avatar()
            : BattleUnit.countBattleAvatar(this._unit, Config.UNIT_TYPE.MINE);
        url = 'Global/texture/Unit_mov/' + avatar;
        this.loadByUrl(
            (data2) => {
                if (data2.err) return;
                var bg = this.seekNodeByName('box1/bg', bg0);
                bg.removeAllChildren();
                var node = new cc.Node();
                node.scale = 2;
                node.parent = bg;
                node.setContentSize(48, 48);
                var anime = UIFrame.CreateAnime(node, this.unitAnime, [data2.ret], [12336], 1);
                var as = anime.play('anime');
                as.wrapMode = cc.WrapMode.Loop;
            },
            url,
            cc.Texture2D,
        );
    }
    _ref2(panel) {
        var e_2, _a;
        var ary;
        var ary2;
        if (this._battle_unit) {
            ary = [
                this._battle_unit.att_base(),
                this._battle_unit.spr_base(),
                this._battle_unit.def_base(),
                this._battle_unit.cri_base(),
                this._battle_unit.mor_base(),
                this._battle_unit.mov_base(),
            ];
            ary2 = [
                this._battle_unit.att(),
                this._battle_unit.spr(),
                this._battle_unit.def(),
                this._battle_unit.cri(),
                this._battle_unit.mor(),
                this._battle_unit.mov(),
            ];
        } else {
            ary = [
                this._unit.att(),
                this._unit.spr(),
                this._unit.def1(),
                this._unit.cri(),
                this._unit.mor(),
                this._unit.mov(),
            ];
            ary2 = ary;
        }
        var max = 0;
        try {
            for (var ary2_1 = __values(ary2), ary2_1_1 = ary2_1.next(); !ary2_1_1.done; ary2_1_1 = ary2_1.next()) {
                var v = ary2_1_1.value;
                max = Math.max(max, v);
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                ary2_1_1 && !ary2_1_1.done && (_a = ary2_1.return) && _a.call(ary2_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        max = max - (max % 100) + 100;
        for (var i = 0; i < 6; i++) {
            var v2 = ary2[i];
            if (i < 5) {
                var v = ary[i];
                var p1 = this.seekCompByName(cc.ProgressBar, 'bg' + i + '/hpAdd_bar', panel);
                var p2 = this.seekCompByName(cc.ProgressBar, 'bg' + i + '/hpSub_bar', panel);
                var p = this.seekCompByName(cc.ProgressBar, 'bg' + i + '/hp_bar', panel);
                p1.node.active = false;
                p2.node.active = false;
                if (v2 < v) {
                    p2.node.active = true;
                    p.progress = v2 / max;
                    p2.progress = v / max;
                } else if (v2 > v) {
                    p1.node.active = true;
                    p.progress = v / max;
                    p1.progress = v2 / max;
                } else p.progress = v / max;
                this.seekCompByName(cc.Label, 'label', p.node).string = v2 != v ? v2 + '/' + v : String(v2);
            } else {
                var str = String(v2);
                if (this._battle_unit) {
                    var lift = this._battle_unit.status(BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS);
                    lift == BattleConfg.UNIT_STATUS_LIFT.UP
                        ? (str += ' ( +2 )')
                        : lift == BattleConfg.UNIT_STATUS_LIFT.DOWN && (str += ' ( -2 )');
                }
                this.seekCompByName(cc.Label, 'bg' + i + '/label0', panel).string = str;
            }
        }
    }
    _ref3(panel) {
        var _loop_1 = function () {
            var node = this_1.seekNodeByName('node' + i, panel);
            var item = this_1._unit.equip(i);
            var lab0 = this_1.seekCompByName(cc.Label, 'label0', node);
            var icon = this_1.seekCompByName(cc.Sprite, 'bg/Item_4-1', node);
            if (item) {
                lab0.string = item.name();
                var url = 'Global/texture/Item/' + item.icon() + '-1';
                this_1.loadByUrl(
                    function (data) {
                        if (data.err) return;
                        icon.spriteFrame = data.ret;
                    },
                    url,
                    cc.SpriteFrame,
                );
            } else {
                lab0.string = '无';
                icon.spriteFrame = null;
            }
            var visible = void 0 != item;
            for (var i_2 = 1; i_2 <= 3; i_2++) {
                var lab2 = this_1.seekCompByName(cc.Label, 'label' + i_2, node);
                lab2.node.active = visible;
            }
            this_1.seekNodeByName('progressBar', node).active = visible;
            if (item) {
                var lab1 = this_1.seekCompByName(cc.Label, 'label1', node);
                lab1.string = String(item.lv());
                var pro = this_1.seekCompByName(cc.ProgressBar, 'progressBar', node);
                var lab = this_1.seekCompByName(cc.Label, 'progressBar/label1', node);
                var EXP_LIMIT = Model.EXP_LIMIT;
                pro.progress = item.exp() / EXP_LIMIT;
                if (item.exp() == EXP_LIMIT) {
                    lab.string = 'MAX';
                    lab.node.color = cc.color(0, 0, 192);
                } else lab.string = String(item.exp() + '/' + EXP_LIMIT);
            }
        };
        var this_1 = this;
        for (var i = 0; i < 3; i++) _loop_1();
    }
    _ref4(panel) {
        var e_3, _a;
        var magics = this._battle_unit ? this._battle_unit.magics() : this._unit.magics();
        while (true) {
            var cn = this._magicContent.children;
            if (cn.length < 1) break;
            this._nodePool.put(cn[0]);
        }
        var idx = 0;
        var item;
        var _loop_2 = function (magic) {
            var ary = [
                Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.NAME),
                Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.EXPEND_MP),
                Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.ICON),
            ];
            if (this_2._nodePool.size() > 0) item = this_2._nodePool.get();
            else {
                item = cc.instantiate(item);
                this_2.addTouchEventListener(item, this_2._onMagickClick.bind(this_2));
            }
            item.parent = this_2._magicContent;
            item['tag2'] = idx;
            for (var i = 0; i < 2; i++) {
                var label = this_2.seekCompByName(cc.Label, 'label' + i, item);
                label.string = String(ary[i]);
            }
            var icon = this_2.seekCompByName(cc.Sprite, 'icon', item);
            this_2.loadByUrl(
                function (data) {
                    if (data.err) return;
                    icon.spriteFrame = data.ret;
                },
                'Global/texture/Magic/' + (ary[2] + 1) + '-1',
                cc.SpriteFrame,
            );
            idx++;
        };
        var this_2 = this;
        try {
            for (
                var magics_1 = __values(magics), magics_1_1 = magics_1.next();
                !magics_1_1.done;
                magics_1_1 = magics_1.next()
            ) {
                var magic = magics_1_1.value;
                _loop_2(magic);
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                magics_1_1 && !magics_1_1.done && (_a = magics_1.return) && _a.call(magics_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
    }
    @property(cc.JsonAsset)
    unitAnime: any;
}
export default UnitInfoLayer;
