import Model from './Model';
import * as ControlScript from './ControlScript';
import Battle from './Battle';
import * as Config from './Config';
import * as Manager from './Manager';
import Tool from './Tool';
import Instance from './Instance';
import * as BattleConfg from './BattleConfg';
import UIFrame from './UIFrame';
import GLoger from './GLoger';
import { createCoroutine } from './CoroutineHelper';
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
class BattleUnit {
    constructor() {
        this._rootNode = null;
        this._mask_node = null;
        this._node = null;
        this._lastRefState = 0;
        this._moveCount = 0;
        this._lastDir = -1;
        this._critN = 0;
        this._type = Config.UNIT_TYPE.MINE;
        this._x = 0;
        this._y = 0;
        this._AI = BattleConfg.AI.ZHU_DONG_CHU_JI;
        this._targetId = -1;
        this._targetX = -1;
        this._targetY = -1;
        this._control = false;
        this._status = {};
        this._enabledRetreatInfo = false;
        this._belong = -1;
    }
    belong() {
        return this._belong;
    }
    avatar() {
        return this._avatar;
    }
    setOhterNodeVisible(visible) {
        var e_1, _a;
        try {
            for (var _b = __values(this._rootNode.children), _c = _b.next(); !_c.done; _c = _b.next()) {
                var node = _c.value;
                var name = node.name;
                ('info' != name && 'status' != name) || (node.active = visible);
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
    canAddExp() {
        var ret = false;
        do {
            var f = this._battleLayer;
            var unit = this._unit;
            if (f.isTrain()) {
                var avgLv = f.unitAvarageLv();
                if (unit.lv() >= avgLv) {
                    f.notify(
                        1,
                        '训练模式下，' +
                            unit.name() +
                            '无法获得经验，等级需小于' +
                            avgLv +
                            ' 级（我军等级最高三人的平均等级）',
                    );
                    break;
                }
            }
            ret = unit.canAddExp();
        } while (false);
        return ret;
    }
    healthState() {
        var ret = 0;
        this._status.hasOwnProperty(BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS) && (ret |= 2);
        this._status.hasOwnProperty(BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS) && (ret |= 4);
        this._status.hasOwnProperty(BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS) && (ret |= 8);
        this._status.hasOwnProperty(BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS) && (ret |= 16);
        return ret;
    }
    enabledRetreatTxt(b) {
        this._enabledRetreatInfo = b;
    }
    save(data) {
        data['id'] = this._unit.id();
        data[String(Config.UNIT_ATTR_NAME.INDEX)] = this._index;
        data[String(Config.UNIT_ATTR_NAME.DIR)] = this._dir;
        data[String(Config.UNIT_ATTR_NAME.X)] = this._x;
        data[String(Config.UNIT_ATTR_NAME.Y)] = this._y;
        data[String(Config.UNIT_ATTR_NAME.CUR_HP)] = this._hp;
        data[String(Config.UNIT_ATTR_NAME.CUR_MP)] = this._mp;
        -1 != this._belong && (data['belong'] = this._belong);
        data['s_avatar'] = this._avatar;
        this._enabledRetreatInfo && (data['hideretreat_txt'] = true);
        this._type != Config.UNIT_TYPE.MINE && (data['type'] = this._type);
        this._AI != BattleConfg.AI.ZHU_DONG_CHU_JI && (data['ai'] = this._AI);
        -1 != this._targetId && (data['ai_id'] = this._targetId);
        -1 != this._targetX && (data['ai_x'] = this._targetX);
        -1 != this._targetY && (data['ai_y'] = this._targetY);
        this.visible() || (data['visible'] = false);
        this._control && (data['ctrl'] = true);
        Tool.len(this._status) > 0 && (data['status'] = this._status);
        this._add_attr && Tool.len(this._add_attr) > 0 && (data['add_attr'] = this._add_attr);
    }
    camp() {
        return this._type;
    }
    static createWithData(unit, fightLayer, data, res) {
        var c = new BattleUnit();
        c._unit = unit;
        c._battleLayer = fightLayer;
        c._index = data[String(Config.UNIT_ATTR_NAME.INDEX)];
        data.hasOwnProperty('type') && (c._type = data['type']);
        c._dir = data[String(Config.UNIT_ATTR_NAME.DIR)];
        c._x = data[String(Config.UNIT_ATTR_NAME.X)];
        c._y = data[String(Config.UNIT_ATTR_NAME.Y)];
        c._hp = data[String(Config.UNIT_ATTR_NAME.CUR_HP)];
        c._mp = data[String(Config.UNIT_ATTR_NAME.CUR_MP)];
        data.hasOwnProperty('belong') && (c._belong = data.belong);
        data.hasOwnProperty('hideretreat_txt') && (c._enabledRetreatInfo = data['hideretreat_txt']);
        data.hasOwnProperty('ai') && (c._AI = data['ai']);
        data.hasOwnProperty('ai_id') && (c._targetId = data['ai_id']);
        data.hasOwnProperty('ai_x') && (c._targetX = data['ai_x']);
        data.hasOwnProperty('ai_y') && (c._targetY = data['ai_y']);
        var visible = true;
        data.hasOwnProperty('visible') && (visible = data['visible']);
        data.hasOwnProperty('ctrl') && (c._control = data['ctrl']);
        data.hasOwnProperty('add_attr') && (c._add_attr = data.add_attr);
        data.hasOwnProperty('status') && (c._status = data['status']);
        c._setAvater(fightLayer.map.node, data['s_avatar'], res);
        c.createInfoNode();
        c._refHpBar();
        c.setVisible(visible);
        if (c._rootNode.active) {
            c.defaultAction(Math.max(0, c.dir()));
            c.refStateAnime();
        }
        c._refProperty();
        return c;
    }
    _refProperty() {
        var e_2, _a;
        var unit = this.unit();
        var data1 = Manager.getManager().callPyScript(
            'battle_unit',
            {
                model: Model.instance(),
            },
            [this],
        );
        data1.hasOwnProperty('skills') && unit.setExSkill(data1.skills);
        var base_attr = {};
        base_attr[String(Config.UNIT_ATTR_NAME.ATT)] = 0;
        base_attr[String(Config.UNIT_ATTR_NAME.DEF)] = 0;
        base_attr[String(Config.UNIT_ATTR_NAME.SPR)] = 0;
        base_attr[String(Config.UNIT_ATTR_NAME.CRI)] = 0;
        base_attr[String(Config.UNIT_ATTR_NAME.MOR)] = 0;
        base_attr[String(Config.UNIT_ATTR_NAME.MOV)] = 0;
        var attrs = data1.attrs;
        if (attrs)
            try {
                for (
                    var attrs_1 = __values(attrs), attrs_1_1 = attrs_1.next();
                    !attrs_1_1.done;
                    attrs_1_1 = attrs_1.next()
                ) {
                    var attr = attrs_1_1.value;
                    var key = String(attr.i);
                    base_attr.hasOwnProperty(key) && (base_attr[key] += attr.v);
                }
            } catch (e_2_1) {
                e_2 = {
                    error: e_2_1,
                };
            } finally {
                try {
                    attrs_1_1 && !attrs_1_1.done && (_a = attrs_1.return) && _a.call(attrs_1);
                } finally {
                    if (e_2) throw e_2.error;
                }
            }
        this._base_attr = base_attr;
    }
    static createWithIndex(unit, fightLayer, index, res, avatar, type, pos, dir, visible, belong, enabledRetreatTxt) {
        var c = new BattleUnit();
        c._belong = belong;
        c._unit = unit;
        c._hp = c.hp();
        c._mp = c.mp();
        c._battleLayer = fightLayer;
        c._index = index;
        c._type = type;
        c.setDirFast(dir);
        c._x = pos.x;
        c._y = pos.y;
        c.setCtrl(type == Config.UNIT_TYPE.MINE);
        c.enabledRetreatTxt(enabledRetreatTxt);
        c._setAvater(fightLayer.map.node, avatar, res);
        c.createInfoNode();
        c._refHpBar();
        c.setVisible(visible);
        c.defaultAction();
        c._refProperty();
        return c;
    }
    lastDir() {
        var v = this._lastDir;
        this._lastDir = -1;
        return v;
    }
    setCtrl(b) {
        this._control = b;
        this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.CTRL);
    }
    control() {
        return this._control;
    }
    setLastDir(dir) {
        if (-1 != this._lastDir) return;
        this._lastDir = dir;
    }
    moveSound() {
        var idx = Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.MOVE_SOUND);
        var ary = [Config.SOUND_INDEX.MATISHEN, Config.SOUND_INDEX.LUNZI, Config.SOUND_INDEX.XINGZOU];
        return ary[Instance.range(idx, 0, ary.length)];
    }
    moveSpeed() {
        return Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.MOVE_SPEED);
    }
    targetId() {
        return this._targetId;
    }
    targetXPos() {
        return this._targetX;
    }
    targetYPos() {
        return this._targetY;
    }
    changeAvatar(avatar, res) {
        var e_3, _a, e_4, _b;
        if (this._avatar == avatar) return;
        this._avatar = avatar;
        var anime = this._node.getComponent(cc.Animation);
        var clips = anime['_clips'];
        try {
            for (
                var clips_1 = __values(clips), clips_1_1 = clips_1.next();
                !clips_1_1.done;
                clips_1_1 = clips_1.next()
            ) {
                var clip = clips_1_1.value;
                var sfs = clip.curveData.comps['cc.Sprite'].spriteFrame;
                try {
                    for (
                        var sfs_1 = ((e_4 = void 0), __values(sfs)), sfs_1_1 = sfs_1.next();
                        !sfs_1_1.done;
                        sfs_1_1 = sfs_1.next()
                    ) {
                        var iter = sfs_1_1.value;
                        var sf = iter.value;
                        var tag = Number(sf.name);
                        var idx = (tag >> 24) & 255;
                        var v = (tag >> 16) & 255;
                        var w = (tag >> 8) & 255;
                        var h = 255 & tag;
                        sf.setTexture(res[v], cc.rect(0, idx * (h + 2) + 1, w, h), false, cc.v2(0, 0), cc.size(w, h));
                    }
                } catch (e_4_1) {
                    e_4 = {
                        error: e_4_1,
                    };
                } finally {
                    try {
                        sfs_1_1 && !sfs_1_1.done && (_b = sfs_1.return) && _b.call(sfs_1);
                    } finally {
                        if (e_4) throw e_4.error;
                    }
                }
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                clips_1_1 && !clips_1_1.done && (_a = clips_1.return) && _a.call(clips_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
    }
    _x1(val) {
        if ('juqiwuqi' == val) {
            val = Config.SOUND_INDEX.YUBEI_GUEN_QIANG;
            do {
                var weapon = this._unit.equip(Config.ITEM_CATEGORY.WEAPONS);
                if (!weapon) break;
                val = weapon.effsound_XuLi();
            } while (false);
        }
        this._battleLayer.playSoundEffect(val);
    }
    _x3(val) {
        if (0 == val) this._rootNode.removeComponent(cc.Mask);
        else {
            var mask = this._rootNode.addComponent(cc.Mask);
            mask.type = cc.Mask.Type.RECT;
            mask.inverted = false;
        }
    }
    _setAvater(map, avatar, res) {
        if (this._avatar == avatar) return;
        this._avatar = avatar;
        var node = new cc.Node();
        this._rootNode = node;
        node.parent = map;
        node.setContentSize(48, 48);
        var node_mask = new cc.Node();
        this._mask_node = node_mask;
        node_mask.parent = node;
        node_mask.setContentSize(80, 80);
        node = new cc.Node();
        this._node = node;
        node.parent = node_mask;
        node.setContentSize(64, 64);
        var size = 12336;
        var anime = UIFrame.CreateAnime(node, this._battleLayer.BRAnime, res, [16448, size, size], 1, 3);
        anime['__cb1'] = this._x1.bind(this);
        anime['__cb2'] = (val) => {
            do {
                var sp3 = node.getComponent(cc.Sprite);
                if (0 == val) {
                    sp3.setMaterial(0, this._battleLayer.defMater);
                    break;
                }
                if (val >= 100) {
                    sp3.setMaterial(0, this._battleLayer.heighLight);
                    val -= 100;
                }
                sp3.getMaterial(0).setProperty('u_value', val / 10);
            } while (false);
        };
        anime['__cb3'] = this._x3.bind(this);
        anime['__cb4'] = function (val) {
            if ('simple' == val) {
                var sp3 = anime.node.getComponent(cc.Sprite);
                sp3.type = cc.Sprite.Type.SIMPLE;
            } else if ('filled' == val) {
                var sp3 = anime.node.getComponent(cc.Sprite);
                sp3.type = cc.Sprite.Type.FILLED;
            }
        };
    }
    terrain() {
        return this._terrain;
    }
    index() {
        return this._index;
    }
    AI() {
        return this._AI;
    }
    setAI(ai, followId, targetX, targetY) {
        void 0 === followId && (followId = -1);
        void 0 === targetX && (targetX = -1);
        void 0 === targetY && (targetY = -1);
        (ai < 0 || ai > BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN) && (ai = BattleConfg.AI.ZHU_DONG_CHU_JI);
        this._AI = ai;
        this._targetId = followId;
        this._targetX = targetX;
        this._targetY = targetY;
    }
    dir() {
        return this._dir;
    }
    hp_cur() {
        return this._hp;
    }
    mp_cur() {
        return this._mp;
    }
    hp_lose() {
        return this.hp() - this.hp_cur();
    }
    mp_lose() {
        return this.mp() - this.mp_cur();
    }
    addHpCur(hp) {
        this._hp = Instance.range(this._hp + hp, 0, this._unit.hp());
        this._refHpBar();
    }
    addMpCur(mp) {
        this._mp = Instance.range(this._mp + mp, 0, this._unit.mp());
    }
    _refHpBar() {
        var p = this._battleLayer.seekCompByName(cc.ProgressBar, 'info/bar2', this._rootNode);
        p.progress = this.hp_cur() / this.hp();
    }
    setCurHp(val) {
        var v = Instance.range(val, 0, this.hp());
        if (this._hp == v) return;
        this._hp = v;
        this._refHpBar();
    }
    setCurMp(val) {
        this._mp = Instance.range(val, 0, this.mp());
    }
    stateInfo() {
        var ret = '';
        for (var i = BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS; i <= BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS; i++) {
            var v = String(i);
            if (!this._status.hasOwnProperty(v)) continue;
            var st = this._status[v];
            var s = Model.instance().stateExInfoByIdx(i);
            do {
                var name = s['name'];
                if (st.hasOwnProperty('lift'))
                    if (0 == st.lift) name += '下降 ';
                    else {
                        if (2 != st.lift) break;
                        name += '上升 ';
                    }
                ret += name + ' ';
            } while (false);
        }
        0 == ret.length && (ret = '正常');
        return ret;
    }
    isDying() {
        return this.visible() && this.isDeath();
    }
    isExist() {
        return this.visible() && !this.isDeath();
    }
    isDeath() {
        return this.hp_cur() < 1;
    }
    isInAttackRange(target) {
        return this.isInAttackRange2(target, this.hitareaIdx());
    }
    isInAttackRange2(target, hitArea) {
        var e_5, _a;
        var ret = false;
        do {
            var data = Model.instance().hitarea(hitArea);
            if (data.hasOwnProperty('all_screen')) {
                ret = true;
                break;
            }
            if (data.hasOwnProperty('self')) break;
            if (data.hasOwnProperty('data')) {
                var ary = data.data;
                var tp = target.pos();
                var p = this.pos();
                try {
                    for (
                        var ary_1 = ((e_5 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                        !ary_1_1.done;
                        ary_1_1 = ary_1.next()
                    ) {
                        var p1 = ary_1_1.value;
                        var x = p1[0] + p.x;
                        var y = p1[1] + p.y;
                        if (tp.x == x && tp.y == y) {
                            ret = true;
                            break;
                        }
                    }
                } catch (e_5_1) {
                    e_5 = {
                        error: e_5_1,
                    };
                } finally {
                    try {
                        ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
                    } finally {
                        if (e_5) throw e_5.error;
                    }
                }
            }
        } while (false);
        return ret;
    }
    type(final) {
        void 0 === final && (final = false);
        var type = this._type;
        if (!final && this.isMiShi()) {
            if (type < Config.UNIT_TYPE.ENEMY) return Config.UNIT_TYPE.AID;
            return Config.UNIT_TYPE.FRIEND;
        }
        return type;
    }
    isMine(final) {
        void 0 === final && (final = false);
        return this.type(final) < Config.UNIT_TYPE.ENEMY;
    }
    unit() {
        return this._unit;
    }
    static countBattleAvatar(unit, type) {
        return BattleUnit.countBattleAvatar2(unit, unit.armPhase(), type);
    }
    static countBattleAvatar2(unit, phase, type) {
        var battle_avatar;
        do {
            var infos = Model.instance().fAvatarGroup(unit.id());
            if (infos) {
                battle_avatar = infos[Math.min(phase, infos.length - 1)];
                break;
            }
            var ary = Model.instance().armData(unit.arm(), Config.ARM_ATTR_NAME.S_AVATAR_GROUP);
            battle_avatar = ary[Instance.range(phase, 0, ary.length - 1)];
            var onlyImg = Model.instance().armData(unit.arm(), Config.ARM_ATTR_NAME.ONLY_S_AVATAR);
            onlyImg || (battle_avatar += Math.min(2, type));
        } while (false);
        return battle_avatar;
    }
    cloneNode() {
        return cc.instantiate(this._node);
    }
    showHarmBar(info) {
        do {
            var harm = void 0;
            var flag = 0;
            var cv = void 0,
                mv = void 0;
            if (info.hasOwnProperty('hp_add')) {
                cv = this.hp_cur();
                mv = this.hp();
                harm = info.hp_add;
                flag |= 1;
            }
            if (info.hasOwnProperty('mp_add')) {
                cv = this.mp_cur();
                mv = this.mp();
                harm = info.mp_add;
                flag |= 1;
            }
            info.hasOwnProperty('hit_rate') && (flag |= 2);
            if (0 == flag) break;
            if (1 & flag) {
                var bars = [];
                for (var i_1 = 0; i_1 < 3; i_1++) {
                    var bar = this._battleLayer.seekCompByName(cc.ProgressBar, 'info/bar' + i_1, this._rootNode);
                    bars.push(bar);
                    bar.node.active = false;
                }
                var ary = void 0;
                if (harm >= 0) {
                    ary = [bars[2], bars[1]];
                    harm = Math.min(mv - cv, harm);
                } else {
                    ary = [bars[0], bars[2]];
                    harm = Math.max(-cv, harm);
                }
                for (var i = 0; i < 2; i++) {
                    var bar = ary[i];
                    bar.node.active = true;
                    bar.progress = 0 == i ? cv / mv : (cv + harm) / mv;
                }
                var lab = this._battleLayer.seekCompByName(cc.Label, 'info/label1', this._rootNode);
                lab.node.active = true;
                lab.string = String(Math.abs(harm));
            }
            if (2 & flag) {
                var lab1 = this._battleLayer.seekCompByName(cc.Label, 'info/label0', this._rootNode);
                lab1.node.active = true;
                lab1.string = Math.floor(info.hit_rate) + '%';
            }
        } while (false);
    }
    terrainImpact(p) {
        void 0 === p && (p = null);
        var ret;
        var x = this._x;
        var y = this._y;
        if (p) {
            this._x = p.x;
            this._y = p.y;
        }
        do {
            do {
                var v2 = this._unit.skill(Config.SKILL_TYPE.DUNZOU);
                if (v2) {
                    ret = v2.v;
                    this._battleLayer.notify(
                        3,
                        this.unit().name() +
                            ' 发动【' +
                            v2.name +
                            '】，所有地形适性强制变为' +
                            ret +
                            '%',
                        false,
                    );
                    break;
                }
                p || (p = cc.v2(this.x(), this.y()));
                var t = this._battleLayer.getBattleTerrain(p.x, p.y);
                var terrain = this.getArmTerrain(t);
                ret = 10 * terrain.effect;
                var v = this._unit.skill(Config.SKILL_TYPE.LINGDI);
                if (v) {
                    GLoger.debug('xxxxxxxxxxxxxxxxx', v);
                    var flag = 0;
                    v.hasOwnProperty('terrains') && -1 != v.terrains.indexOf(t) && (flag |= 1);
                    if (1 & flag && ret < v.v) {
                        this._battleLayer.notify(
                            3,
                            this.unit().name() +
                                ' 发动【' +
                                v.name +
                                '】，地形适性强制变为' +
                                v.v +
                                '%',
                            false,
                        );
                        ret = v.v;
                    }
                }
            } while (false);
            if (this._battleLayer.weather() == BattleConfg.WEATHER.HAO_YU) {
                var v2 = this.unit().skill(Config.SKILL_TYPE.NENGZHENG);
                v2
                    ? this._battleLayer.notify(
                          3,
                          this.unit().name() +
                              ' 发动【' +
                              v2.name +
                              '】，大雨天气时保持地形',
                          false,
                      )
                    : (ret = Math.max(90, ret - 5));
            }
            var v3 = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.RLPD, 5);
            if (v3) {
                var c2 = v3.c;
                v3 = v3.v;
                ret = Math.max(v3.v, ret);
                this._battleLayer.notify(
                    2,
                    this.unit().name() +
                        '处于' +
                        c2.unit().name() +
                        '的【' +
                        v3.name +
                        '】光环内，地形适性至少' +
                        v3.v +
                        '%',
                    false,
                );
            }
        } while (false);
        this._x = x;
        this._y = y;
        return ret;
    }
    getArmTerrain(terrain) {
        var ret;
        do {
            var terrain2 = Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.TERRAIN);
            var key = String(terrain);
            if (!terrain2.hasOwnProperty(key)) {
                ret = {
                    effect: 10,
                    expend: 255,
                };
                break;
            }
            var v = terrain2[key];
            ret = {
                expend: (65280 & v) >> 8,
                effect: 255 & v,
            };
        } while (false);
        return ret;
    }
    count_magic_hitRate(target, magicIdx) {
        var z = 0;
        do {
            var v2 = this.unit().skill(Config.SKILL_TYPE.SHENSUAN);
            if (v2) {
                z = 100;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，法术必定命中',
                    false,
                );
                break;
            }
            v2 = this.unit().skill(Config.SKILL_TYPE.TIANXUAN);
            if (v2 && this.isMine() == this._battleLayer.curCamp() < Config.UNIT_TYPE.ENEMY) {
                z = 100;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，本方回合法术' +
                        v2.v +
                        '%命中',
                    false,
                );
                break;
            }
            var mustSucc = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.MAST_SUCC);
            if (mustSucc) z = 100;
            else {
                do {
                    var v2_1 = target.unit().skill(Config.SKILL_TYPE.FSMY);
                    if (v2_1) {
                        z = 0;
                        this._battleLayer.notify(
                            3,
                            target._unit.name() +
                                ' 发动【' +
                                v2_1.name +
                                '】，使得法术无法命中自己',
                            false,
                        );
                        break;
                    }
                    var x1 = this.mor_final();
                    var y1 = target.mor_final();
                    var x = this.spr_final() + x1;
                    var y = target.spr_final() + y1;
                    if (x >= 2 * y) {
                        z = 100;
                        break;
                    }
                    if (x >= y) {
                        z = (10 * (x - y)) / y + 90;
                        break;
                    }
                    if (x >= y / 2) {
                        z = (30 * (x - y / 2)) / (y / 2) + 60;
                        break;
                    }
                    z = (30 * (x - y / 3)) / (y / 3) + 30;
                } while (false);
                var v2_2 = this.unit().skill(Config.SKILL_TYPE.JINGMIAO);
                if (v2_2) {
                    var idx = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
                    if (-1 != v2_2.magics_class.indexOf(idx)) {
                        z += v2_2.v;
                        this._battleLayer.notify(
                            3,
                            this._unit.name() +
                                ' 发动【' +
                                v2_2.name +
                                '】，法术命中率增加' +
                                v2_2.v +
                                '%',
                            false,
                        );
                    }
                }
                v2_2 = target.unit().skill(Config.SKILL_TYPE.JDFSMZ);
                if (v2_2) {
                    z -= v2_2.v;
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            v2_2.name +
                            '】，法术命中减少' +
                            v2_2.v,
                        false,
                    );
                }
                z = Instance.range(Math.floor(z), 25, 100);
            }
        } while (false);
        return z;
    }
    count_hitRate(target, flag) {
        var ret = false;
        do {
            var v = target.unit().skill(Config.SKILL_TYPE.WUSHUANG);
            if (v) {
                var isMine = this._battleLayer.curCamp() < Config.UNIT_TYPE.ENEMY;
                if (isMine == target.isMine()) {
                    this._battleLayer.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v.name +
                            '】，本方阶段必不格挡',
                        false,
                    );
                    ret = true;
                    break;
                }
            }
            if (flag & BattleConfg.ATTACK_FLAG.CRIT) {
                var v_1 = target.unit().skill(Config.SKILL_TYPE.JINGGANG);
                if (v_1) {
                    this._battleLayer.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v_1.name +
                            '】，格挡了致命一击',
                        false,
                    );
                    var huxi = this.unit().skill(Config.SKILL_TYPE.HUXI);
                    if (!huxi) break;
                    this._battleLayer.notify(
                        3,
                        this.unit().name() +
                            ' 发动【' +
                            huxi.name +
                            '】，无视了' +
                            target.unit().name() +
                            '的防暴击',
                        false,
                    );
                }
            }
            if (flag & BattleConfg.ATTACK_FLAG.LIANJI) {
                var v_2 = target.unit().skill(Config.SKILL_TYPE.WUWEI);
                if (v_2) {
                    this._battleLayer.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v_2.name +
                            '】，格挡了连击',
                        false,
                    );
                    break;
                }
            }
            var v1 = Tool.random(0, 100);
            var v2 = this.count_hitRate2(target);
            ret = v1 <= v2;
        } while (false);
        return ret;
    }
    status(status) {
        var ret = BattleConfg.UNIT_STATUS_LIFT.NORMAL;
        do {
            var k = String(status);
            if (!this._status.hasOwnProperty(k)) break;
            ret =
                status <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS
                    ? this._status[k]['lift']
                    : BattleConfg.UNIT_STATUS_LIFT.DOWN;
        } while (false);
        return ret;
    }
    count_hitRate2(target) {
        var z = 0;
        do {
            var v2 = this.unit().skill(Config.SKILL_TYPE.LIEGONG);
            if (v2) {
                z = 100;
                this._battleLayer.notify(
                    3,
                    this._unit.name() + ' 发动【' + v2.name + '】，攻击必中。',
                    false,
                );
                break;
            }
            v2 = this.unit().skill(Config.SKILL_TYPE.TIANXUAN);
            if (v2 && this.isMine() == this._battleLayer.curCamp() < Config.UNIT_TYPE.ENEMY) {
                z = 100;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，本方回合' +
                        v2.v +
                        '%命中',
                    false,
                );
                break;
            }
            if (target.isHunLuan()) {
                z = 100;
                this._battleLayer.notify(3, target._unit.name() + ' 混乱，100%被命中', false);
                break;
            }
            do {
                var x = this.cri_final();
                var y = target.cri_final();
                if (x >= 2 * y) {
                    z = 100;
                    break;
                }
                if (x >= y) {
                    z = (10 * (x - y)) / y + 90;
                    break;
                }
                if (x >= y / 2) {
                    z = (30 * (x - y / 2)) / (y / 2) + 60;
                    break;
                }
                z = (30 * (x - y / 3)) / (y / 3) + 30;
            } while (false);
            v2 = target.unit().skill(Config.SKILL_TYPE.YAOYAN);
            if (v2) {
                z -= v2.v;
                this._battleLayer.notify(
                    3,
                    target._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，受到攻击时，减少攻击方的命中率' +
                        v2.v +
                        '%',
                    false,
                );
            }
            z = Math.floor(z);
        } while (false);
        this._battleLayer.notify(
            3,
            this.unit().name() +
                '攻击' +
                target.unit().name() +
                '的命中率为' +
                z +
                '%; 最低命中率为:25%',
            false,
        );
        return Math.max(z, 25);
    }
    count_sjl(target) {
        var sjl = 0;
        do {
            var v2 = this._unit.skill(Config.SKILL_TYPE.GUIQI);
            if (v2) {
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，攻击必定双击',
                    false,
                );
                sjl = 100;
                break;
            }
            var x = this.cri_final();
            var y = target.cri_final();
            if (x >= 3 * y) {
                sjl = 100;
                break;
            }
            do {
                if (x >= 2 * y) {
                    sjl = x / y;
                    sjl *= 0.8;
                    sjl -= 1.4;
                    sjl *= 100;
                    break;
                }
                if (x >= y) {
                    sjl = x / y;
                    sjl *= 0.18;
                    sjl -= 0.16;
                    sjl *= 100;
                    break;
                }
            } while (false);
            v2 = this.unit().skill(Config.SKILL_TYPE.FEN_XUN);
            if (v2) {
                sjl += v2.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，双击率增加' +
                        v2.v +
                        '%',
                    false,
                );
            }
            sjl = Instance.range(Math.floor(sjl), 0, 100);
        } while (false);
        return Tool.random(0, 100) <= sjl;
    }
    getMagicRate(magic_idx, terrain, flag_in) {
        void 0 === flag_in && (flag_in = 3);
        var weather_rate = 100;
        do {
            if (!(1 & flag_in)) break;
            var rate = Model.instance().magicData(magic_idx, Config.MAGIC_ATTR_NAME.WEATHER_RATE);
            if (!rate) break;
            var key = String(this._battleLayer.weather());
            if (!rate.hasOwnProperty(key)) break;
            weather_rate = rate[key];
        } while (false);
        var class2 = Model.instance().magicData(magic_idx, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
        var terrain_rate = 100;
        do {
            if (!(2 & flag_in)) break;
            if (class2 <= Config.MAGIC_CLASS.TU) {
                var flag2 = Model.instance().magicTerrain(terrain);
                if (0 == (flag2 & (1 << class2))) {
                    terrain_rate = 0;
                    break;
                }
            }
            var rate = Model.instance().magicData(magic_idx, Config.MAGIC_ATTR_NAME.TERRAIN_RATE);
            if (!rate) break;
            var key = String(terrain);
            if (!rate.hasOwnProperty(key)) break;
            terrain_rate = rate[key];
        } while (false);
        do {
            var v2 = this._unit.skill(Config.SKILL_TYPE.HUANSHU);
            if (!v2) break;
            var find = false;
            do {
                var flag_1 = 0;
                if (v2.hasOwnProperty('magics')) {
                    flag_1 |= 1;
                    if (-1 != v2.magics.indexOf(magic_idx)) {
                        find = true;
                        break;
                    }
                }
                if (v2.hasOwnProperty('magics_class')) {
                    flag_1 |= 2;
                    if (-1 != v2.magics_class.indexOf(class2)) {
                        find = true;
                        break;
                    }
                }
                0 == flag_1 && (find = true);
            } while (false);
            if (!find) break;
            var flag = 0;
            v2.hasOwnProperty('flag') && (flag = v2.flag);
            if (
                1 & flag_in &&
                flag & Config.HUANSHU_FLAG.WEATHER &&
                v2.hasOwnProperty('weathers') &&
                -1 == v2.weathers.indexOf(this._battleLayer.weather())
            )
                break;
            if (
                2 & flag_in &&
                flag & Config.HUANSHU_FLAG.TERRAIN &&
                v2.hasOwnProperty('terrains') &&
                -1 == v2.terrains.indexOf(terrain)
            )
                break;
            1 & flag_in &&
                weather_rate < 1 &&
                (weather_rate = v2.hasOwnProperty('weather_rate') ? v2.weather_rate : 100);
            2 & flag_in &&
                terrain_rate < 1 &&
                (terrain_rate = v2.hasOwnProperty('terrain_rate') ? v2.terrain_rate : 100);
        } while (false);
        return {
            weather: weather_rate,
            terrain: terrain_rate,
        };
    }
    count_magicHarm(magicIdx, target) {
        var result = 0;
        var spr = this.spr_final();
        var magic_type = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TYPE);
        var magic_name = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.NAME);
        var p = target.pos();
        var rate2 = this.getMagicRate(magicIdx, this._battleLayer.getBattleTerrain(p.x, p.y));
        var base_rate = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.HARM_RATE) || 100;
        switch (magic_type) {
            case Config.MAGIC_TYPE.HUIFU_MP:
                result = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EXPEND_MP);
                break;
            case Config.MAGIC_TYPE.HUIFU_HP:
                var v = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EFFECT) || 0;
                var base_value = Math.floor((spr * base_rate) / 100) + v;
                var append_rate = 100;
                var v2 = this._unit.skill(Config.SKILL_TYPE.QUANYONG);
                if (v2) {
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            v2.name +
                            "】, '" +
                            magic_name +
                            "'法术恢复能力增加" +
                            v2.v +
                            '%',
                        false,
                    );
                    append_rate += v2.v;
                }
                result = Math.floor((base_value * append_rate) / 100);
                result = Math.floor((result * rate2.weather) / 100);
                result = Math.floor((result * rate2.terrain) / 100);
                this._battleLayer.notify(
                    1,
                    this._unit.name() +
                        ' 法术基础恢复:' +
                        base_value +
                        '; 恢复比例:' +
                        base_rate +
                        '%; 恢复加成:' +
                        (append_rate - 100) +
                        '%; 天气适性:' +
                        (rate2.weather - 100) +
                        '%; 地形适性:' +
                        (rate2.terrain - 100) +
                        '%; 恢复效果:' +
                        result,
                    false,
                );
                break;
            case Config.MAGIC_TYPE.GONG_HUO:
            case Config.MAGIC_TYPE.GONG_SHUI:
            case Config.MAGIC_TYPE.GONG_FENG:
            case Config.MAGIC_TYPE.GONG_DI:
            case Config.MAGIC_TYPE.LEI_JI:
            case Config.MAGIC_TYPE.XISHOU_MP:
            case Config.MAGIC_TYPE.XI_XUE:
            case Config.MAGIC_TYPE.ZHONGDU:
            case Config.MAGIC_TYPE.MABI:
                var pojia = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.PO_JIA) || 0;
                if (pojia < 1) {
                    var v3 = this.unit().skill(Config.SKILL_TYPE.FSPJ);
                    if (v3) {
                        pojia = v3.v;
                        this._battleLayer.notify(
                            3,
                            this._unit.name() +
                                ' 发动【' +
                                v3.name +
                                '】, 法术攻击时无视精神差距，对目标造成破甲伤害',
                            false,
                        );
                    }
                }
                if (pojia > 0) {
                    var v = Math.floor(target.hp() * (pojia / 1e3));
                    result = Math.min(pojia, v);
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 对目标造成' +
                            Math.floor(pojia / 10) +
                            '%的法术破甲伤害(' +
                            v +
                            '); 最高伤害:' +
                            pojia,
                        false,
                    );
                    break;
                }
                var harm1 = Math.floor((spr - target.spr_final()) / 3 + 25 + this.unit().lv());
                var harm2 = Math.floor((harm1 * base_rate) / 100);
                var rate = this._count_magic_rate(target, magicIdx);
                var add = this._count_magic_add(target, magicIdx);
                var arm_harm_rate =
                    Model.instance().armData(target._unit.arm(), Config.ARM_ATTR_NAME.MAGIC_HARM) || 100;
                var harm3 = Math.floor((harm2 * arm_harm_rate) / 100);
                harm3 += add;
                var harm4 = Math.floor((harm3 * rate) / 100);
                var harm5 = Math.floor((harm4 * rate2.weather) / 100);
                var harm6 = Math.floor((harm5 * rate2.terrain) / 100);
                var min_harm = 1;
                this.isMine() || (min_harm = Math.floor(this.unit().lv() * (Model.instance().lv() + 1) * 0.2));
                this._battleLayer.notify(
                    1,
                    this._unit.name() +
                        '对' +
                        target.unit().name() +
                        '基础法术伤害为:' +
                        harm1 +
                        '; 伤害系数:' +
                        base_rate +
                        '%(' +
                        harm2 +
                        '); 兵种适性:' +
                        (arm_harm_rate - 100) +
                        '%(' +
                        harm3 +
                        '); 伤害增加:' +
                        add +
                        '; 伤害加成:' +
                        (rate - 100) +
                        '%(' +
                        harm4 +
                        '); 天气适性:' +
                        (rate2.weather - 100) +
                        '%; 地形适性:' +
                        (rate2.terrain - 100) +
                        '%(' +
                        harm6 +
                        '); 最低伤害:' +
                        min_harm,
                    false,
                );
                result = Math.max(min_harm, harm6);
        }
        return result;
    }
    _count_magic_add(target, magicIdx) {
        var harm = 0;
        var guimou = this.unit().skill(Config.SKILL_TYPE.GUIMOU);
        if (guimou) {
            var find = false;
            do {
                if (guimou.hasOwnProperty('magics')) {
                    find = -1 != guimou.magics.indexOf(magicIdx);
                    if (find) break;
                }
                if (guimou.hasOwnProperty('magics_class')) {
                    var magic_class = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
                    find = -1 != guimou.magics_class.indexOf(magic_class);
                }
            } while (false);
            if (find) {
                var units = this._battleLayer.filterHitAreaUnit(this, guimou.hitarea, 8);
                var size = units.length;
                if (size > 0) {
                    var v99 = guimou.v * size;
                    harm += v99;
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            guimou.name +
                            '】，法术增伤' +
                            v99,
                        false,
                    );
                }
            }
        }
        return harm;
    }
    _count_magic_rate(target, magicIdx) {
        var rate = 100;
        var v2 = this.unit().skill(Config.SKILL_TYPE.CCFY);
        if (v2) {
            var weather = this._battleLayer.weather();
            if (-1 == v2.weathers.indexOf(weather)) {
                rate += v2.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，法术增伤' +
                        v2.v +
                        '%',
                    false,
                );
            }
        }
        v2 = this._unit.skill(Config.SKILL_TYPE.JINGWEI);
        if (v2) {
            rate += v2.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v2.name +
                    '】，法术增伤' +
                    v2.v +
                    '%',
                false,
            );
        }
        v2 = target.unit().skill(Config.SKILL_TYPE.FAKANG);
        if (v2) {
            rate -= v2.v;
            this._battleLayer.notify(
                3,
                target._unit.name() +
                    ' 发动【' +
                    v2.name +
                    '】，法术减伤' +
                    v2.v +
                    '%',
                false,
            );
        }
        v2 = this.unit().skill(Config.SKILL_TYPE.GUIDAO);
        if (v2) {
            var find = false;
            do {
                if (v2.hasOwnProperty('magics')) {
                    find = -1 != v2.magics.indexOf(magicIdx);
                    if (find) break;
                }
                if (v2.hasOwnProperty('magics_class')) {
                    var magic_class = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
                    find = -1 != v2.magics_class.indexOf(magic_class);
                }
            } while (false);
            if (find) {
                rate += v2.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，法术增伤' +
                        v2.v +
                        '%',
                    false,
                );
            }
        }
        v2 = this._unit.skill(Config.SKILL_TYPE.LRHY);
        if (v2) {
            var temp = false;
            v2.hasOwnProperty('temp') && (temp = v2.temp);
            if (temp) {
                rate += v2.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，法术增伤' +
                        v2.v +
                        '%',
                    false,
                );
            }
        }
        do {
            var v = this._unit.skill(Config.SKILL_TYPE.QUANCAI);
            if (!v) break;
            var item = this._unit.equip(Config.ITEM_CATEGORY.WEAPONS);
            if (!item) break;
            if (-1 != v.item1.indexOf(item.id()) || -1 != v.item2.indexOf(item.id())) {
                rate += v.v0;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，法术增伤' +
                        v.v0 +
                        '%',
                    false,
                );
            }
        } while (false);
        do {
            var v = this._unit.skill(Config.SKILL_TYPE.ZHUOYUE);
            if (!v) break;
            var r = 2 * (v.v1 - (5 - this._battleLayer.weather()) * v.v2);
            if (r < 1) break;
            rate += r;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，法术增伤' + r + '%',
                false,
            );
        } while (false);
        v2 = this.unit().skill(Config.SKILL_TYPE.JINGMIAO);
        if (v2) {
            var type = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
            if (-1 != v2.magics_class.indexOf(type)) {
                rate += v2.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v2.name +
                        '】，法术增伤' +
                        v2.v +
                        '%',
                    false,
                );
            }
        }
        do {
            v2 = this.unit().skill(Config.SKILL_TYPE.MAIDONG);
            if (!v2) break;
            if (this.hp_cur() < Math.floor(this.mp() / 2)) break;
            rate += v2.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v2.name +
                    '】，法术增伤' +
                    v2.v +
                    '%',
                false,
            );
        } while (false);
        v2 = this._battleLayer.testGuangHuan(target, Config.SKILL_TYPE.JUNHUENG, 5);
        if (v2) {
            var c2 = v2.c;
            v2 = v2.v;
            rate -= v2.v;
            this._battleLayer.notify(
                3,
                target.unit().name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v2.name +
                    '】光环内，法术减伤' +
                    v2.v +
                    '%',
                false,
            );
        }
        return rate;
    }
    x() {
        return this._x;
    }
    y() {
        return this._y;
    }
    pos() {
        return cc.v2(this._x, this._y);
    }
    _count_base_harm(target) {
        var harm = 0;
        do {
            var att_terrain_rate = this.terrainImpact();
            var def_terrain_rate = target.terrainImpact();
            var weiya = this.unit().skill(Config.SKILL_TYPE.WEIYA);
            if (weiya) {
                def_terrain_rate = Math.max(weiya.v1, def_terrain_rate - weiya.v);
                this._battleLayer.notify(
                    3,
                    this.unit().name() +
                        ' 发动【' +
                        weiya.name +
                        '】，' +
                        target.unit().name() +
                        '地形适性减少' +
                        weiya.v +
                        '%; 最低适性' +
                        weiya.v1 +
                        '%; (' +
                        def_terrain_rate +
                        ')',
                    false,
                );
            }
            var rate = 0;
            var v2 = target.unit().skill(Config.SKILL_TYPE.BISHI);
            if (v2) {
                rate -= v2.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v2.name +
                        '】，' +
                        this.unit().name() +
                        '攻击力减少' +
                        v2.v +
                        '%',
                    false,
                );
            }
            var att2 = this.att_final(rate);
            var att3 = Math.floor((att2 * att_terrain_rate) / 100);
            100 != att_terrain_rate &&
                this._battleLayer.notify(
                    3,
                    this.unit().name() +
                        ' 地形适性' +
                        (att_terrain_rate - 100) +
                        '%; 攻击力为: (' +
                        att3 +
                        ')',
                    false,
                );
            rate = 0;
            v2 = this.unit().skill(Config.SKILL_TYPE.JIE_WEI);
            if (v2) {
                rate -= v2.v;
                this._battleLayer.notify(
                    3,
                    this.unit().name() +
                        ' 发动【' +
                        v2.name +
                        '】，' +
                        target.unit().name() +
                        '防御力减少' +
                        v2.v +
                        '%',
                    false,
                );
            }
            var def2 = target.def_final(rate);
            var def3 = Math.floor((def2 * def_terrain_rate) / 100);
            100 != def_terrain_rate &&
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 地形适性' +
                        (def_terrain_rate - 100) +
                        '%; 防御力为：(' +
                        def3 +
                        ')',
                    false,
                );
            harm = Math.floor((att3 - def3) / 2) + 25 + this.unit().lv();
        } while (false);
        return harm;
    }
    _count_atk_bzsx(target) {
        var ret = 100;
        do {
            var v = this.unit().skill(Config.SKILL_TYPE.JDKZ);
            if (v) {
                ret = 100 + v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，' +
                        this._unit.name() +
                        '攻击' +
                        target._unit.name() +
                        '，兵种克制为' +
                        (100 + v.v) +
                        '%',
                    false,
                );
                break;
            }
            v = target.unit().skill(Config.SKILL_TYPE.JDKZ);
            if (v) {
                ret = 100 - v.v;
                this._battleLayer.notify(
                    3,
                    target._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，' +
                        this._unit.name() +
                        '攻击' +
                        target._unit.name() +
                        '，兵种克制为' +
                        (100 - v.v) +
                        '%',
                    false,
                );
                break;
            }
            var restrain = Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.ARM_RESTRAIN);
            if (void 0 != restrain) {
                var key = String(target.unit().armCategory());
                if (!restrain.hasOwnProperty(key)) break;
                ret = restrain[key];
                100 != ret &&
                    this._battleLayer.notify(
                        2,
                        this._unit.name() +
                            '攻击' +
                            target._unit.name() +
                            '，兵种克制为' +
                            (ret - 100) +
                            '%',
                        false,
                    );
            }
        } while (false);
        return ret;
    }
    distance(unit) {
        var p1 = this.pos();
        var p2 = unit.pos();
        return Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
    }
    _count_atk_harm_bonus(target, flag) {
        var e_6, _a;
        var rate = 100;
        if (target.isHunLuan()) {
            rate += 10;
            this._battleLayer.notify(
                3,
                '由于' + target.unit().name() + '混乱中，攻击增伤10%',
                false,
            );
        }
        if (flag & BattleConfg.ATTACK_FLAG.WEIGONG) {
            var unit = this._battleLayer.unit_attack;
            do {
                if (unit == this) {
                    var zhangshi = unit.unit().skill(Config.SKILL_TYPE.ZHANGSHI);
                    if (zhangshi) {
                        rate += zhangshi.v;
                        this._battleLayer.notify(
                            3,
                            unit.unit().name() +
                                ' 发动【' +
                                zhangshi.name +
                                '】，' +
                                this._unit.name() +
                                '围攻增伤' +
                                zhangshi.v +
                                '%',
                            false,
                        );
                        break;
                    }
                }
                var heji = unit.unit().skill(Config.SKILL_TYPE.HEJI);
                if (heji) {
                    rate += heji.v;
                    this._battleLayer.notify(
                        3,
                        unit.unit().name() +
                            ' 发动【' +
                            heji.name +
                            '】，' +
                            this._unit.name() +
                            '围攻伤害' +
                            heji.v +
                            '%',
                        false,
                    );
                }
            } while (false);
        }
        var v = this._unit.skill(Config.SKILL_TYPE.QIANGGONG);
        if (v) {
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v.v + '%',
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.CCFY);
        if (v) {
            var weater = this._battleLayer.weather();
            if (-1 != v.weathers.indexOf(weater)) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.HUNU);
        if (v) {
            var find = false;
            for (var i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS; i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS; i++)
                if (this.status(v) != BattleConfg.UNIT_STATUS_LIFT.NORMAL) {
                    find = true;
                    break;
                }
            if (find) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.JFGJ);
        if (v) {
            var v2_3 = Math.floor((14 - target.mov_final()) * v.v);
            rate += v2_3;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击增伤' +
                    v2_3 +
                    '%',
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.JUMA);
        if (v) {
            var ride = Model.instance().armData(target.unit().arm(), Config.ARM_ATTR_NAME.RIDE);
            if (ride) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.JUMIE);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            var d = Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
            var v2_4 = v.v2 + (v.v1 - d) * v.v0;
            rate += v2_4;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击增伤' +
                    v2_4 +
                    '%',
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.QILING);
        if (v) {
            var units = this._battleLayer.filterHitAreaUnit(target, v.hitarea, 13);
            if (0 == units.length) {
                var v2_5 = v.v;
                rate += v2_5;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v2_5 +
                        '%',
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.HWYX);
        if (v) {
            var temp = 0;
            v.hasOwnProperty('temp') && (temp = v.temp);
            if (0 == temp) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.LRHY);
        if (v) {
            var temp = false;
            v.hasOwnProperty('temp') && (temp = v.temp);
            if (!temp) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this.unit().skill(Config.SKILL_TYPE.BADAO);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            if (p1.x == p2.x || p1.y == p2.y) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，直线方向攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = this.unit().skill(Config.SKILL_TYPE.GSDN);
        if (v && !this.isInAttackRange2(target, v.hitarea)) {
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，远距攻击增伤' +
                    v.v +
                    '%',
                false,
            );
            rate += v.v;
        }
        v = this.unit().skill(Config.SKILL_TYPE.ROUBO);
        if (v && this.isInAttackRange2(target, v.hitarea)) {
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，近距攻击增伤' +
                    v.v +
                    '%',
                false,
            );
            rate += v.v;
        }
        v = this.unit().skill(Config.SKILL_TYPE.SHENWEI);
        if (v) {
            var nn = this.distance(target) * v.v;
            rate += nn;
            this._battleLayer.notify(
                3,
                this.unit().name() + ' 发动【' + v.name + '】，攻击增伤' + nn + '%',
                false,
            );
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.HMGJ);
            if (!v) break;
            if (flag & (BattleConfg.ATTACK_FLAG.FZGJ | BattleConfg.ATTACK_FLAG.YDGJ)) {
                this._battleLayer.notify(
                    1,
                    this._unit.name() +
                        ' 奋战攻击、引导攻击无法发动【' +
                        v.name +
                        '】',
                    false,
                );
                break;
            }
            var v2_6 = v.v;
            var str_1 = '已转向';
            if (0 == (flag & BattleConfg.ATTACK_FLAG.CHANGE_DIR)) {
                v2_6 = Math.floor(v2_6 / 2);
                str_1 = '未转向，伤害减半';
            }
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，' +
                    str_1 +
                    '，攻击增伤' +
                    v2_6 +
                    '%',
                false,
            );
            rate += v2_6;
        } while (false);
        do {
            v = this._unit.skill(Config.SKILL_TYPE.TJGJ);
            if (!v) break;
            if (flag & BattleConfg.ATTACK_FLAG.HAVE_CT) break;
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，无可穿透单位时，攻击增伤' +
                    v.v +
                    '%',
                false,
            );
        } while (false);
        do {
            v = this._unit.skill(Config.SKILL_TYPE.WUWEI2);
            if (!v) break;
            var hp = target.hp();
            var hp_cur = target.hp_cur();
            if (!(hp_cur < Math.floor((hp * v.v1) / 100) || hp_cur > Math.floor((hp * v.v2) / 100))) break;
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v.v + '%',
                false,
            );
        } while (false);
        do {
            var tpgj = this.unit().skill(Config.SKILL_TYPE.TPGJ);
            var lbwb = target.unit().skill(Config.SKILL_TYPE.LBWB);
            if (!(tpgj || lbwb)) break;
            var canback = target.canBack(this.pos());
            if (tpgj) {
                var v_3 = tpgj.v;
                var str_2 = '不可后退';
                if (canback) {
                    str_2 = '可后退，伤害减半';
                    v_3 = Math.floor(v_3 / 2);
                }
                this._battleLayer.notify(
                    3,
                    this.unit().name() +
                        ' 发动【' +
                        tpgj.name +
                        '】，' +
                        target.unit().name() +
                        str_2 +
                        '，攻击增伤' +
                        v_3 +
                        '%',
                    false,
                );
                rate += v_3;
            }
            if (lbwb && canback) {
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        lbwb.name +
                        '】，可后退，攻击减伤' +
                        lbwb.v1 +
                        '%',
                    false,
                );
                rate -= lbwb.v1;
            }
        } while (false);
        v = this._unit.skill(Config.SKILL_TYPE.WUBIAN);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            if ((p1.x == p2.x || p1.y == p2.y) && this.distance(target) < 3) {
                rate += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，加强四向2格，攻击增伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.CFGJ);
            if (!v) break;
            if (!v.hasOwnProperty('temp')) break;
            if (0 == (flag & BattleConfg.ATTACK_FLAG.ZHUDONG)) {
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 非主动攻击无法发动【' +
                        v.name +
                        '】',
                    false,
                );
                break;
            }
            if (flag & (BattleConfg.ATTACK_FLAG.YDGJ | BattleConfg.ATTACK_FLAG.FZGJ)) {
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 奋战攻击、引导攻击时无法发动【' +
                        v.name +
                        '】',
                    false,
                );
                break;
            }
            var v2_7 = v.v;
            var move_len = v.temp;
            if (move_len > 1) {
                v2_7 *= move_len - 1;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】, 移动距离为' +
                        (move_len - 1) +
                        ', 攻击增伤' +
                        v2_7 +
                        '%',
                    false,
                );
                var ta_zhen = target.unit().skill(Config.SKILL_TYPE.TAZHENG);
                if (ta_zhen) {
                    var rate8 = Math.min(ta_zhen.v0, (move_len - 1) * ta_zhen.v1);
                    v2_7 = Math.max(0, v2_7 - rate8);
                    this._battleLayer.notify(
                        3,
                        target._unit.name() +
                            ' 发动【' +
                            ta_zhen.name +
                            '】，反冲锋攻击减伤' +
                            rate8 +
                            '%(' +
                            v2_7 +
                            ')',
                        false,
                    );
                }
                rate += v2_7;
            }
        } while (false);
        do {
            var kuang_zhan = this._unit.skill(Config.SKILL_TYPE.KUANG_ZHAN);
            if (!kuang_zhan) break;
            if (flag & BattleConfg.ATTACK_FLAG.ZHUDONG && !(flag & BattleConfg.ATTACK_FLAG.CTGJ)) {
                var tid = target.unit().id();
                if (kuang_zhan.hasOwnProperty('temp')) {
                    var temp = kuang_zhan.temp;
                    var id = (4294901760 & temp) >> 16;
                    if (id != tid) {
                        delete kuang_zhan.temp;
                        this._battleLayer.notify(
                            2,
                            this.unit().name() +
                                '由于改变了主动攻击目标，【' +
                                kuang_zhan.name +
                                '】被重置',
                            false,
                        );
                    }
                }
                if (!kuang_zhan.hasOwnProperty('temp')) {
                    kuang_zhan.temp = tid << 16;
                    break;
                }
                var temp = kuang_zhan.temp;
                var n_1 = 65535 & temp;
                if (n_1 < kuang_zhan.v0) {
                    n_1++;
                    kuang_zhan.temp = (tid << 16) | n_1;
                    this._battleLayer.notify(
                        3,
                        this.unit().name() +
                            '主动攻击目标和上次相同，【' +
                            kuang_zhan.name +
                            '】效果叠加(' +
                            n_1 +
                            '/' +
                            kuang_zhan.v0 +
                            ')',
                        false,
                    );
                }
            }
            if (!kuang_zhan.hasOwnProperty('temp')) break;
            var n = 65535 & kuang_zhan.temp;
            if (n < 1) break;
            var rate3 = kuang_zhan.v2;
            n > 1 && (rate3 += (n - 1) * kuang_zhan.v1);
            rate += rate3;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    kuang_zhan.name +
                    '】，攻击增伤' +
                    rate3 +
                    '%',
                false,
            );
        } while (false);
        v = this._unit.skill(Config.SKILL_TYPE.XUSHI);
        do {
            if (!v) break;
            if (!v.hasOwnProperty('temp')) break;
            var r = v.temp * v.v;
            rate += r;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + r + '%',
                false,
            );
        } while (false);
        do {
            v = this._unit.skill(Config.SKILL_TYPE.QUANCAI);
            if (!v) break;
            var item = this._unit.equip(Config.ITEM_CATEGORY.WEAPONS);
            if (!item) break;
            if (-1 != v.item1.indexOf(item.id())) break;
            rate += v.v1;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击增伤' +
                    v.v1 +
                    '%',
                false,
            );
        } while (false);
        do {
            v = this._unit.skill(Config.SKILL_TYPE.NIZHAN);
            if (!v) break;
            var n_v = this.mp_cur() > 0 ? v.v1 : v.v0;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + n_v + '%',
                false,
            );
            rate += n_v;
        } while (false);
        v = target.unit().skill(Config.SKILL_TYPE.BUQU);
        if (v) {
            var v2_8 = 100 - Math.floor((this.hp_cur() / this.hp()) * 100);
            rate -= v2_8;
            this._battleLayer.notify(
                3,
                target.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击减伤' +
                    v2_8 +
                    '%',
                false,
            );
        }
        v = target.unit().skill(Config.SKILL_TYPE.JIANGU);
        if (v) {
            rate -= v.v;
            this._battleLayer.notify(
                3,
                target.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击减伤' +
                    v.v +
                    '%',
                false,
            );
        }
        v = target.unit().skill(Config.SKILL_TYPE.JUANWU);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            if (1 == Math.abs(p1.x - p2.x) && 1 == Math.abs(p1.y - p2.y)) {
                rate -= v.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击攻击减伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = target.unit().skill(Config.SKILL_TYPE.POSHI);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            var find = false;
            var ary = Model.instance().hitareaPoints(v.hitarea);
            try {
                for (var ary_2 = __values(ary), ary_2_1 = ary_2.next(); !ary_2_1.done; ary_2_1 = ary_2.next()) {
                    var p = ary_2_1.value;
                    var x = p1.x + p[0];
                    var y = p1.y + p[1];
                    if (x == p2.x && y == p2.y) {
                        find = true;
                        break;
                    }
                }
            } catch (e_6_1) {
                e_6 = {
                    error: e_6_1,
                };
            } finally {
                try {
                    ary_2_1 && !ary_2_1.done && (_a = ary_2.return) && _a.call(ary_2);
                } finally {
                    if (e_6) throw e_6.error;
                }
            }
            if (!find) {
                rate -= v.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，远距攻击减伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = target.unit().skill(Config.SKILL_TYPE.TIEQI);
        if (v) {
            var remote = Model.instance().armData(this._unit.arm(), Config.ARM_ATTR_NAME.REMOTE_ARM);
            if (remote) {
                rate -= v.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，远程攻击减伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        var str, v2;
        v = target.unit().skill(Config.SKILL_TYPE.ZHONGZHUANG);
        if (v) {
            do {
                var dir1 = this.countDir(target);
                var dir2 = target.dir();
                if (dir1 == dir2) {
                    v2 = Math.floor(v.v / 3);
                    str = '背面';
                    break;
                }
                if (2 == Math.abs(dir1 - dir2)) {
                    v2 = v.v;
                    str = '正面';
                    break;
                }
                str = '侧面';
                v2 = Math.floor((2 * v.v) / 3);
            } while (false);
            this._battleLayer.notify(
                3,
                target.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，被' +
                    str +
                    '攻击减伤' +
                    v2 +
                    '%',
                false,
            );
            rate -= v2;
        }
        v = target.unit().skill(Config.SKILL_TYPE.HWYX);
        if (v) {
            var temp = 0;
            v.hasOwnProperty('temp') && (temp = v.temp);
            if (1 == temp) {
                rate -= v.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击减伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        v = target.unit().skill(Config.SKILL_TYPE.FANGZHEN);
        if (v) {
            var p1 = this.pos();
            var p2 = target.pos();
            if (p1.x == p2.x || p1.y == p2.y) {
                rate -= v.v;
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，直线方向减伤' +
                        v.v +
                        '%',
                    false,
                );
            }
        }
        return rate;
    }
    _count_atk_harm_add(target) {
        var e_7, _a;
        var harm = 0;
        var v = this._unit.skill(Config.SKILL_TYPE.JDGJ);
        if (v) {
            var p1 = this.pos();
            var n = 0;
            var arys = Model.instance().hitareaPoints(v.hitarea);
            try {
                for (var arys_1 = __values(arys), arys_1_1 = arys_1.next(); !arys_1_1.done; arys_1_1 = arys_1.next()) {
                    var p = arys_1_1.value;
                    if (!this._battleLayer.searchUnitByPos(p1.x + p[0], p1.y + p[1], 1)) continue;
                    n++;
                }
            } catch (e_7_1) {
                e_7 = {
                    error: e_7_1,
                };
            } finally {
                try {
                    arys_1_1 && !arys_1_1.done && (_a = arys_1.return) && _a.call(arys_1);
                } finally {
                    if (e_7) throw e_7.error;
                }
            }
            if (n > 0) {
                var v2 = v.v * n;
                harm += v2;
                this._battleLayer.notify(
                    3,
                    this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v2,
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.CUIXIN);
        if (v) {
            harm += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v.v,
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.BIAOHAN);
        if (v) {
            var v2 = Math.floor((this.hp() * v.v) / 100);
            harm += v2;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v2,
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.DIFA);
        if (v) {
            var v2 = Math.floor((target.mp() * v.v) / 100);
            if (v2 > 0) {
                harm += v2;
                this._battleLayer.notify(
                    3,
                    this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v2,
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.HUANGJIAN);
        if (v) {
            var v2 = v.v - this.terrainImpact();
            harm += v2;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击增伤' + v2,
                false,
            );
        }
        return harm;
    }
    _count_atk_crit(target, flag) {
        var rate = 100;
        if (flag & BattleConfg.ATTACK_FLAG.CRIT) {
            this._battleLayer.notify(1, this._unit.name() + '暴击，攻击增伤50%', false);
            rate += 50;
        }
        if (flag & BattleConfg.ATTACK_FLAG.FAN_JI) {
            var jingwu = this.unit().skill(Config.SKILL_TYPE.JINGWU);
            if (jingwu)
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        jingwu.name +
                        '】，反击不减伤',
                    false,
                );
            else {
                this._battleLayer.notify(
                    1,
                    this._unit.name() + ' 反击，攻击减伤25%',
                    false,
                );
                rate -= 25;
            }
            var data = this._unit.skill(Config.SKILL_TYPE.FANSHI);
            if (data && data.hasOwnProperty('temp')) {
                delete data.temp;
                var v = data.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        data.name +
                        '】，攻击增伤' +
                        v +
                        '%',
                    false,
                );
                rate += v;
            }
        }
        if (flag & BattleConfg.ATTACK_FLAG.LIANJI) {
            this._battleLayer.notify(1, this._unit.name() + '连击，攻击减伤25%', false);
            rate -= 25;
        }
        if (flag & BattleConfg.ATTACK_FLAG.CTGJ) {
            this._battleLayer.notify(
                1,
                this._unit.name() +
                    '穿透攻击' +
                    target.unit().name() +
                    '，攻击减伤20%',
                false,
            );
            rate -= 20;
        }
        do {
            var v = this._unit.skill(Config.SKILL_TYPE.TXGJ);
            if (!v) break;
            if (flag & (BattleConfg.ATTACK_FLAG.FZGJ | BattleConfg.ATTACK_FLAG.YDGJ)) {
                this._battleLayer.notify(
                    1,
                    this._unit.name() +
                        ' 引导攻击、奋战攻击无法发动【' +
                        v.name +
                        '】',
                    false,
                );
                break;
            }
            var str = void 0,
                v2 = void 0;
            do {
                var dir1 = this.countDir(target);
                var dir2 = target.dir();
                if (dir1 == dir2) {
                    v2 = v.v;
                    str = '背面';
                    break;
                }
                if (2 == Math.abs(dir1 - dir2)) {
                    v2 = Math.floor(0.5 * v.v);
                    str = '正面';
                    break;
                }
                str = '侧面';
                v2 = Math.floor(0.75 * v.v);
            } while (false);
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击' +
                    str +
                    '伤害加成' +
                    v2 +
                    '%',
                false,
            );
            rate += v2;
        } while (false);
        return rate;
    }
    count_attackHarm(target, flag) {
        var harm = 0;
        do {
            var v = target.unit().skill(Config.SKILL_TYPE.WUSHUANG);
            if (v) {
                var isMine = this._battleLayer.curCamp() < Config.UNIT_TYPE.ENEMY;
                if (isMine == target.isMine()) {
                    harm = v.v;
                    this._battleLayer.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v.name +
                            '】，本方阶段，受到伤害强制为' +
                            v.v,
                        false,
                    );
                    break;
                }
            }
            harm = this._count_base_harm(target);
            var rate_bzsx = this._count_atk_bzsx(target);
            var rate_shjc = this._count_atk_harm_bonus(target, flag);
            var harm_add = this._count_atk_harm_add(target);
            var rate_zmjc = this._count_atk_crit(target, flag);
            var base_harm1 = harm;
            harm = Math.floor((harm * rate_bzsx) / 100);
            harm = Math.floor((harm * rate_shjc) / 100);
            harm += harm_add;
            v = this._unit.skill(Config.SKILL_TYPE.PJGJ);
            if (v && harm < v.v) {
                harm = v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】,将该伤害强制转变为' +
                        v.v,
                    false,
                );
            }
            var jian_wen = target.unit().skill(Config.SKILL_TYPE.JIANWEN);
            if (jian_wen && harm > jian_wen.v) {
                this._battleLayer.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        jian_wen.name +
                        '】，伤害从' +
                        harm +
                        '降低为' +
                        jian_wen.v,
                    false,
                );
                harm = jian_wen.v;
            }
            var base_harm = harm;
            harm = Math.floor((harm * rate_zmjc) / 100);
            var min = 1;
            if (!this.isMine()) {
                var lv = 20 * (Model.instance().lv() + 2);
                min = Math.max(1, Math.floor((this.unit().lv() * lv) / 100));
            }
            this._battleLayer.notify(
                1,
                this._unit.name() +
                    '攻击' +
                    target.unit().name() +
                    '(' +
                    base_harm1 +
                    '); 兵种适性' +
                    (rate_bzsx - 100) +
                    '%; 伤害加成:' +
                    (rate_shjc - 100) +
                    '%; 增伤:' +
                    harm_add +
                    '(' +
                    base_harm +
                    '); 特攻加成:' +
                    (rate_zmjc - 100) +
                    '%(' +
                    harm +
                    '); 最低伤害为:' +
                    min,
                false,
            );
            harm = Math.max(min, harm);
            var rzgj = this.unit().skill(Config.SKILL_TYPE.RZGJ);
            if (!rzgj) break;
            harm = Math.min(target.hp_cur() - 1, harm);
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    rzgj.name +
                    '】,至少给敌人留 1 血',
                false,
            );
        } while (false);
        return harm;
    }
    _attr(idx) {
        var ret = 0;
        do {
            if (!this._add_attr) break;
            var key = String(idx);
            if (!this._add_attr.hasOwnProperty(key)) break;
            ret = this._add_attr[key];
        } while (false);
        return ret;
    }
    _addAttr(idx, val) {
        this._add_attr || (this._add_attr = {});
        var key = String(idx);
        this._add_attr.hasOwnProperty(key) || (this._add_attr[key] = 0);
        this._add_attr[key] += val;
        0 == this._add_attr[key] && delete this._add_attr[key];
        Tool.len(this._add_attr) < 1 && (this._add_attr = void 0);
    }
    att_base() {
        return (
            this._unit.att() +
            this._base_attr[String(Config.UNIT_ATTR_NAME.ATT)] +
            this._attr(Config.UNIT_ATTR_NAME.ATT)
        );
    }
    def_base() {
        return (
            this.unit().def1() +
            this._base_attr[String(Config.UNIT_ATTR_NAME.DEF)] +
            this._attr(Config.UNIT_ATTR_NAME.DEF)
        );
    }
    spr_base() {
        return (
            this.unit().spr() +
            this._base_attr[String(Config.UNIT_ATTR_NAME.SPR)] +
            this._attr(Config.UNIT_ATTR_NAME.SPR)
        );
    }
    cri_base() {
        return (
            this.unit().cri() +
            this._base_attr[String(Config.UNIT_ATTR_NAME.CRI)] +
            this._attr(Config.UNIT_ATTR_NAME.CRI)
        );
    }
    mor_base() {
        return (
            this.unit().mor() +
            this._base_attr[String(Config.UNIT_ATTR_NAME.MOR)] +
            this._attr(Config.UNIT_ATTR_NAME.MOR)
        );
    }
    mov_base() {
        return this.unit().mov() + this._base_attr[String(Config.UNIT_ATTR_NAME.MOV)];
    }
    att() {
        var rate = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            rate += 10;
            this._battleLayer.notify(
                3,
                this._unit.name() + '攻击力提升，增加10%',
                false,
            );
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            rate -= 7;
            this._battleLayer.notify(
                3,
                this._unit.name() + '攻击力降低，减少7%',
                false,
            );
        }
        var ret = this.att_base();
        0 != rate && (ret = Math.max(0, Math.floor((ret * (rate + 100)) / 100)));
        return ret;
    }
    def() {
        var rate = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            rate += 10;
            this._battleLayer.notify(
                3,
                this._unit.name() + '防御力提升，增加10%',
                false,
            );
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            rate -= 10;
            this._battleLayer.notify(
                3,
                this._unit.name() + '防御力降低，减少10%',
                false,
            );
        }
        var ret = this.def_base();
        0 != rate && (ret = Math.max(0, Math.floor((ret * (rate + 100)) / 100)));
        return ret;
    }
    spr() {
        var rate = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.SPR_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            rate += 20;
            this._battleLayer.notify(
                3,
                this._unit.name() + '精神力提升，增加20%',
                false,
            );
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            rate -= 20;
            this._battleLayer.notify(
                3,
                this._unit.name() + '精神力降低，减少20%',
                false,
            );
        }
        var ret = this.spr_base();
        0 != rate && (ret = Math.max(0, Math.floor((ret * (rate + 100)) / 100)));
        return ret;
    }
    cri() {
        var rate = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.CRI_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            rate += 20;
            this._battleLayer.notify(
                3,
                this._unit.name() + '爆发力提升，增加20%',
                false,
            );
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            rate -= 20;
            this._battleLayer.notify(
                3,
                this._unit.name() + '爆发力降低，减少20%',
                false,
            );
        }
        var ret = this.cri_base();
        0 != rate && (ret = Math.max(0, Math.floor((ret * (rate + 100)) / 100)));
        return ret;
    }
    mor() {
        var rate = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.MOR_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            rate += 20;
            this._battleLayer.notify(3, this._unit.name() + '士气提升，增加20%', false);
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            rate -= 20;
            this._battleLayer.notify(3, this._unit.name() + '士气降低，减少20%', false);
        }
        var ret = this.mor_base();
        0 != rate && (ret = Math.max(0, Math.floor((ret * (rate + 100)) / 100)));
        return ret;
    }
    mov() {
        var add = 0;
        var lift = this.status(BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS);
        if (lift == BattleConfg.UNIT_STATUS_LIFT.UP) {
            this._battleLayer.notify(3, this._unit.name() + '移动力提升，增加2', false);
            add += 2;
        } else if (lift == BattleConfg.UNIT_STATUS_LIFT.DOWN) {
            this._battleLayer.notify(3, this._unit.name() + '移动力降低，减少2', false);
            add -= 2;
        }
        var mov1 = this.mov_base();
        var mov2 = mov1;
        0 != add && (mov2 += add);
        return mov2;
    }
    att_final(att_rate) {
        var e_8, _a;
        var att_add = 0;
        var v = this._unit.skill(Config.SKILL_TYPE.HHGJ);
        if (v)
            do {
                var temp = 0;
                v.hasOwnProperty('temp') && (temp = v.temp);
                if (temp < 1) break;
                var v9 = v.v3 * temp;
                att_add += v9;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击力增加' +
                        v9,
                    false,
                );
            } while (false);
        v = this._unit.skill(Config.SKILL_TYPE.FANGYUAN);
        if (v && this._battleLayer.curCamp() == Math.min(this.type(), 2)) {
            att_add += v.v1;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击力增加' +
                    v.v1,
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.NIFAN);
        if (v) {
            var mp = this.mp_cur();
            if (mp > 0) {
                att_add += mp;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击力增加' +
                        mp,
                    false,
                );
            }
        }
        v = this._unit.skill(Config.SKILL_TYPE.ZHENGDANG);
        if (v)
            do {
                var temp = 0;
                v.hasOwnProperty('temp') && (temp = v.temp);
                if (temp < 1) break;
                var v2_9 = v.v * temp;
                att_add += v2_9;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击力增加' +
                        v2_9,
                    false,
                );
            } while (false);
        v = this._unit.skill(Config.SKILL_TYPE.JIANG);
        if (v) {
            att_add += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，攻击力增加' + v.v,
                false,
            );
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.ZHANGCHI);
            if (!v) break;
            if (this.hp_cur() < Math.floor(this.hp() / 2)) break;
            att_add += v.v1;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击力增加' +
                    v.v1,
                false,
            );
        } while (false);
        v = this._unit.skill(Config.SKILL_TYPE.SGGW);
        if (v) {
            var offset = 10 - Math.floor((10 * this.hp_cur()) / this.hp());
            offset = v.v - offset;
            att_rate += offset;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击力增加' +
                    offset +
                    '%',
                false,
            );
        }
        do {
            var v_4 = this._unit.skill(Config.SKILL_TYPE.ZHUOYUE);
            if (!v_4) break;
            var r = v_4.v1 - this._battleLayer.weather() * v_4.v2;
            if (r < 1) break;
            att_rate += r;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v_4.name +
                    '】，攻击力增加' +
                    r +
                    '%',
                false,
            );
        } while (false);
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 5);
        if (v) {
            var c2 = v.c;
            v = v.v;
            att_rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，攻击力增加' +
                    v.v +
                    '%',
                false,
            );
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.MAIDONG);
            if (!v) break;
            if (this.mp_cur() >= Math.floor(this.mp() / 2)) break;
            att_rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击力增加' +
                    v.v +
                    '%',
                false,
            );
        } while (false);
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 6);
        if (v) {
            var c2 = v.c;
            v = v.v;
            att_rate -= v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '【' +
                    v.name +
                    '】光环内，攻击力减少' +
                    v.v +
                    '%',
                false,
            );
        }
        var v2 = this._unit.skill(Config.SKILL_TYPE.YINGHUN);
        if (v2 && this.mp_cur() > 0) {
            att_rate += v2.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v2.name +
                    '】，攻击力增加' +
                    v2.v +
                    '%',
                false,
            );
        }
        v2 = this.unit().skill(Config.SKILL_TYPE.YFDG);
        if (v2) {
            var isMine = this.isMine();
            var find = false;
            var p1 = this.pos();
            var round = Model.instance().hitareaPoints(v2.hitarea);
            try {
                for (
                    var round_1 = __values(round), round_1_1 = round_1.next();
                    !round_1_1.done;
                    round_1_1 = round_1.next()
                ) {
                    var v_5 = round_1_1.value;
                    var c = this._battleLayer.searchUnitByPos(p1.x + v_5[0], p1.y + v_5[1], 1);
                    if (!c) continue;
                    if (c.isMine() != isMine) continue;
                    find = true;
                    break;
                }
            } catch (e_8_1) {
                e_8 = {
                    error: e_8_1,
                };
            } finally {
                try {
                    round_1_1 && !round_1_1.done && (_a = round_1.return) && _a.call(round_1);
                } finally {
                    if (e_8) throw e_8.error;
                }
            }
            var v3 = v2.v;
            var str = '身边无友军';
            if (find) {
                str = '身边存在友军，减半';
                v3 = Math.floor(v3 / 2);
            }
            att_rate += v3;
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 发动【' +
                    v2.name +
                    '】, ' +
                    str +
                    ', 攻击力增加' +
                    v3 +
                    '%',
                false,
            );
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.XIONGWEI);
            if (!v) break;
            var r = (10 - Math.floor((this.hp_cur() / this.hp()) * 10)) * v.v;
            if (r < 1) break;
            att_rate += r;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击力增加' +
                    r +
                    '%',
                false,
            );
        } while (false);
        var att1 = this.att();
        var att3 = att1;
        if (0 != att_add || 0 != att_rate) {
            var att2 = att1 + att_add;
            att3 = Math.floor((att2 * (att_rate + 100)) / 100);
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 攻击力(' +
                    att1 +
                    '); 增加' +
                    att_add +
                    '(' +
                    att2 +
                    '); 加成' +
                    att_rate +
                    '%(' +
                    att3 +
                    ')',
                false,
            );
        }
        return att3;
    }
    def_final(rate) {
        var e_9, _a;
        void 0 === rate && (rate = 0);
        var def_rate = rate;
        var def_add = 0;
        var v2 = this.unit().skill(Config.SKILL_TYPE.YINGHUN);
        if (v2 && this.mp_cur() > 0) {
            def_rate += v2.v;
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 发动【' +
                    v2.name +
                    '】，防御力增加' +
                    v2.v +
                    '%',
                false,
            );
        }
        v2 = this.unit().skill(Config.SKILL_TYPE.YFDG);
        if (v2) {
            var isMine = this.isMine();
            var find = false;
            var p1 = this.pos();
            var round = Model.instance().hitareaPoints(v2.hitarea);
            try {
                for (
                    var round_2 = __values(round), round_2_1 = round_2.next();
                    !round_2_1.done;
                    round_2_1 = round_2.next()
                ) {
                    var v_6 = round_2_1.value;
                    var c = this._battleLayer.searchUnitByPos(p1.x + v_6[0], p1.y + v_6[1], 1);
                    if (!c) continue;
                    if (c.isMine() != isMine) continue;
                    find = true;
                    break;
                }
            } catch (e_9_1) {
                e_9 = {
                    error: e_9_1,
                };
            } finally {
                try {
                    round_2_1 && !round_2_1.done && (_a = round_2.return) && _a.call(round_2);
                } finally {
                    if (e_9) throw e_9.error;
                }
            }
            var v3 = v2.v;
            var str = '身边无友军';
            if (find) {
                str = '身边存在友军，减半';
                v3 = Math.floor(v3 / 2);
            }
            def_rate += v3;
            this._battleLayer.notify(
                3,
                this.unit().name() +
                    ' 发动【' +
                    v2.name +
                    '】, ' +
                    str +
                    ', 防御力增加' +
                    v3 +
                    '%',
                false,
            );
        }
        do {
            var v_7 = this._unit.skill(Config.SKILL_TYPE.ZHANGCHI);
            if (!v_7) break;
            if (this.hp_cur() > Math.floor(this.hp() / 2)) break;
            def_rate += v_7.v0;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v_7.name +
                    '】，防御力增加' +
                    v_7.v1,
                false,
            );
        } while (false);
        var v = this._unit.skill(Config.SKILL_TYPE.FANGYUAN);
        if (v && this._battleLayer.curCamp() == Math.min(this.type(), 2)) {
            def_add -= v.v0;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，防御力减少' +
                    v.v0,
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.SGGW);
        if (v) {
            var offset = 10 - Math.floor((10 * this.hp_cur()) / this.hp());
            if (offset > 0) {
                def_rate += offset;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，防御力增加' +
                        offset +
                        '%',
                    false,
                );
            }
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.ZHUOYUE);
            if (!v) break;
            var r = v.v1 - this._battleLayer.weather() * v.v2;
            if (r < 1) break;
            def_rate += r;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，防御力增加' +
                    r +
                    '%',
                false,
            );
        } while (false);
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 5);
        if (v) {
            var c2 = v.c;
            v = v.v;
            def_rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，防御力增加' +
                    v.v +
                    '%',
                false,
            );
        }
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 6);
        if (v) {
            var c2 = v.c;
            v = v.v;
            def_rate -= v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，防御力减少' +
                    v.v +
                    '%',
                false,
            );
        }
        v = this._unit.skill(Config.SKILL_TYPE.YOULING);
        if (v) {
            var units = this._battleLayer.filterHitAreaUnit(this, v.hitarea, 2);
            var len = units.length;
            if (len > 0) {
                var v3 = v.v * len;
                def_rate += v3;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，防御力增加' +
                        v3 +
                        '%',
                    false,
                );
            }
        }
        do {
            v = this._unit.skill(Config.SKILL_TYPE.MAIDONG);
            if (!v) break;
            if (this.mp_cur() >= Math.floor(this.mp() / 2)) break;
            def_rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，防御力增加' +
                    v.v +
                    '%',
                false,
            );
        } while (false);
        var def1;
        do {
            var d = this.unit().skill(Config.SKILL_TYPE.SHUANGFEI);
            if (d) {
                var v_8 = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.BIYI, 5);
                if (v_8) {
                    var c2 = v_8.c;
                    def1 = c2.def_base() - c2.unit().lv();
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            d.name +
                            '】，防御力等于' +
                            c2.unit().name() +
                            '的防御减其等级',
                        false,
                    );
                    break;
                }
            }
            def1 = this.def();
        } while (false);
        var def2 = def1;
        if (0 != def_add || 0 != def_rate) {
            def2 = Math.floor(((def1 + def_add) * (def_rate + 100)) / 100);
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 防御力(' +
                    def1 +
                    '); 增加' +
                    def_add +
                    '; 加成' +
                    def_rate +
                    '%(' +
                    def2 +
                    ')',
                false,
            );
        }
        return def2;
    }
    spr_final() {
        var rate = 0;
        var add = 0;
        var v = this._unit.skill(Config.SKILL_TYPE.HHGJ);
        if (v)
            do {
                if (0 == v.v0) break;
                var temp = 0;
                v.hasOwnProperty('temp') && (temp = v.temp);
                if (temp < 1) break;
                var v9 = 2 * v.v3 * temp;
                add += v9;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，精神力增加' +
                        v9,
                    false,
                );
            } while (false);
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 5);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，精神力增加' +
                    v.v +
                    '%',
                false,
            );
        }
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.ZCCZ, 6);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate -= v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，精神力减少' +
                    v.v +
                    '%',
                false,
            );
        }
        var spr1 = 0;
        do {
            var d = this._unit.skill(Config.SKILL_TYPE.BIYI);
            if (d) {
                var v_9 = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.SHUANGFEI, 5);
                if (v_9) {
                    var c2 = v_9.c;
                    v_9 = v_9.v;
                    spr1 = c2.spr_base() - 2 * c2.unit().lv();
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 处于' +
                            c2.unit().name() +
                            '的【' +
                            v_9.name +
                            '】光环内，精神力等于' +
                            c2.unit().name() +
                            '的精神减其等级*2',
                        false,
                    );
                    break;
                }
            }
            spr1 = this.spr_base();
        } while (false);
        var spr2 = spr1;
        if (0 != add || 0 != rate) {
            spr2 = Math.max(0, Math.floor(((spr1 + add) * (rate + 100)) / 100));
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 精神力(' +
                    spr1 +
                    '); 增加' +
                    add +
                    '; 加成' +
                    rate +
                    '%(' +
                    spr2 +
                    ')',
                false,
            );
        }
        return spr2;
    }
    cri_final() {
        var add = 0;
        var rate = 0;
        var v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.JILI, 6);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate -= v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，爆发减少' +
                    v.v +
                    '%',
                false,
            );
        }
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.JILI, 5);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，爆发增加' +
                    v.v +
                    '%',
                false,
            );
        }
        var cri1 = this.cri();
        var cri2 = cri1;
        if (0 != add || 0 != rate) {
            cri2 = Math.max(0, Math.floor(((cri1 + add) * (rate + 100)) / 100));
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 爆发力(' +
                    cri1 +
                    '); 增加' +
                    add +
                    '; 加成' +
                    rate +
                    '%(' +
                    cri2 +
                    ')',
                false,
            );
        }
        return cri2;
    }
    mor_final() {
        var xj = this.unit().skill(Config.SKILL_TYPE.XIAOJI);
        if (xj) {
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + xj.name + '】，士气强制为0',
                false,
            );
            return 0;
        }
        var add = 0;
        var rate = 0;
        var d = this._unit.skill(Config.SKILL_TYPE.HHGJ);
        if (d)
            do {
                if (0 == d.v0) break;
                var temp = 0;
                d.hasOwnProperty('temp') && (temp = d.temp);
                if (temp < 1) break;
                var v9 = 2 * d.v3 * temp;
                this._battleLayer.notify(
                    3,
                    this._unit.name() + ' 发动【' + d.name + '】，士气增加' + v9,
                    false,
                );
                add += v9;
            } while (false);
        var v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.JILI, 6);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate -= v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，士气减少' +
                    v.v +
                    '%',
                false,
            );
        }
        v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.JILI, 5);
        if (v) {
            var c2 = v.c;
            v = v.v;
            rate += v.v;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 处于' +
                    c2.unit().name() +
                    '的【' +
                    v.name +
                    '】光环内，士气增加' +
                    v.v +
                    '%',
                false,
            );
        }
        var mor1 = this.mor_base();
        var mor2 = mor1;
        if (0 != add || 0 != rate) {
            mor2 = Math.max(0, Math.floor(((mor1 + add) * (rate + 100)) / 100));
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 士气(' +
                    mor1 +
                    '); 增加' +
                    add +
                    '; 加成' +
                    rate +
                    '%(' +
                    mor2 +
                    ')',
                false,
            );
        }
        return mor2;
    }
    mov_final() {
        var mov1 = this.mov();
        var weather = this._battleLayer.weather();
        if (weather == BattleConfg.WEATHER.FENG || weather == BattleConfg.WEATHER.HAO_YU) {
            this._battleLayer.notify(
                3,
                '风、雨天，' + this._unit.name() + '移动力降低1',
                false,
            );
            mov1 -= 1;
        }
        return Math.max(0, mov1);
    }
    addAtt(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.ATT, v);
    }
    addDef(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.DEF, v);
    }
    addSpr(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.SPR, v);
    }
    addCri(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.CRI, v);
    }
    addMor(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.MOR, v);
    }
    addHp(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.HP, v);
        this.setCurHp(Math.min(this.hp_cur(), this.hp()));
    }
    addMp(v) {
        this._addAttr(Config.UNIT_ATTR_NAME.MP, v);
        this.setCurMp(Math.min(this.mp_cur(), this.mp()));
    }
    magics() {
        var e_10, _a, e_11, _b, e_12, _c, e_13, _d, e_14, _e;
        var v1;
        do {
            var v2 = this.unit().magics();
            var v7 = this.unit().skill(Config.SKILL_TYPE.FSMF);
            if (v7) {
                var v3 = new Set();
                try {
                    for (
                        var v2_10 = ((e_10 = void 0), __values(v2)), v2_10_1 = v2_10.next();
                        !v2_10_1.done;
                        v2_10_1 = v2_10.next()
                    ) {
                        var v = v2_10_1.value;
                        v3.add(v);
                    }
                } catch (e_10_1) {
                    e_10 = {
                        error: e_10_1,
                    };
                } finally {
                    try {
                        v2_10_1 && !v2_10_1.done && (_a = v2_10.return) && _a.call(v2_10);
                    } finally {
                        if (e_10) throw e_10.error;
                    }
                }
                var srcLen = v3.size;
                var offset = Model.instance().hitareaPoints(v7.hitarea);
                var ids = {};
                try {
                    for (
                        var offset_1 = ((e_11 = void 0), __values(offset)), offset_1_1 = offset_1.next();
                        !offset_1_1.done;
                        offset_1_1 = offset_1.next()
                    ) {
                        var p = offset_1_1.value;
                        var c2 = this._battleLayer.searchUnitByPos(p[0] + this.x(), p[1] + this.y(), 1);
                        if (!c2) continue;
                        var v2_12 = c2.unit().magics();
                        if (v2_12.length < 1) continue;
                        try {
                            for (
                                var v2_11 = ((e_12 = void 0), __values(v2_12)), v2_11_1 = v2_11.next();
                                !v2_11_1.done;
                                v2_11_1 = v2_11.next()
                            ) {
                                var v = v2_11_1.value;
                                ids[String(v)] = v;
                            }
                        } catch (e_12_1) {
                            e_12 = {
                                error: e_12_1,
                            };
                        } finally {
                            try {
                                v2_11_1 && !v2_11_1.done && (_c = v2_11.return) && _c.call(v2_11);
                            } finally {
                                if (e_12) throw e_12.error;
                            }
                        }
                    }
                } catch (e_11_1) {
                    e_11 = {
                        error: e_11_1,
                    };
                } finally {
                    try {
                        offset_1_1 && !offset_1_1.done && (_b = offset_1.return) && _b.call(offset_1);
                    } finally {
                        if (e_11) throw e_11.error;
                    }
                }
                var magics = v7.magics;
                try {
                    for (
                        var magics_1 = ((e_13 = void 0), __values(magics)), magics_1_1 = magics_1.next();
                        !magics_1_1.done;
                        magics_1_1 = magics_1.next()
                    ) {
                        var si = magics_1_1.value;
                        delete ids[String(si)];
                    }
                } catch (e_13_1) {
                    e_13 = {
                        error: e_13_1,
                    };
                } finally {
                    try {
                        magics_1_1 && !magics_1_1.done && (_d = magics_1.return) && _d.call(magics_1);
                    } finally {
                        if (e_13) throw e_13.error;
                    }
                }
                for (var id in ids) v3.add(ids[id]);
                if (v3.size > srcLen) {
                    v1 = [];
                    try {
                        for (
                            var v3_1 = ((e_14 = void 0), __values(v3)), v3_1_1 = v3_1.next();
                            !v3_1_1.done;
                            v3_1_1 = v3_1.next()
                        ) {
                            var v = v3_1_1.value;
                            v1.push(v);
                        }
                    } catch (e_14_1) {
                        e_14 = {
                            error: e_14_1,
                        };
                    } finally {
                        try {
                            v3_1_1 && !v3_1_1.done && (_e = v3_1.return) && _e.call(v3_1);
                        } finally {
                            if (e_14) throw e_14.error;
                        }
                    }
                    v1.sort(function (a, b) {
                        return a - b;
                    });
                    break;
                }
            }
            v1 = v2;
        } while (false);
        return v1;
    }
    checkCrit() {
        var b = this._critN % 2 == 0;
        this._critN++;
        return b;
    }
    count_crit_rate(target) {
        var ret = false;
        do {
            var v = this.unit().skill(Config.SKILL_TYPE.WEIFENG);
            if (v) {
                ret = true;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，攻击必定暴击',
                    false,
                );
                break;
            }
            var x = this.mor_final();
            var y = target.mor_final();
            if (x >= 3 * y) {
                ret = true;
                break;
            }
            var z = 0;
            do {
                if (x >= 2 * y) {
                    z = (x / y) * 0.8;
                    z -= 1.4;
                    z *= 100;
                    break;
                }
                if (x >= y) {
                    z = (x / y) * 0.18;
                    z -= 0.16;
                    z *= 100;
                    break;
                }
            } while (false);
            v = this.unit().skill(Config.SKILL_TYPE.DONGCHA);
            if (v) {
                z += v.v;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        '】，暴击概率增加' +
                        v.v +
                        '%',
                    false,
                );
            }
            z = Instance.range(Math.floor(z), 0, 100);
            ret = Tool.random(0, 99) < z;
            ret && this._battleLayer.notify(3, this._unit.name() + ' 暴击', false);
        } while (false);
        do {
            if (!ret) break;
            var sqgj = this.unit().skill(Config.SKILL_TYPE.SQGJ);
            if (sqgj) {
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        sqgj.name +
                        '】，无法发动暴击',
                    false,
                );
                ret = false;
                break;
            }
            var feilong = target.unit().skill(Config.SKILL_TYPE.FEILONG);
            if (feilong) {
                this._battleLayer.notify(
                    3,
                    target._unit.name() +
                        ' 发动【' +
                        feilong.name +
                        '】，将' +
                        this.unit().name() +
                        '的暴击转化为普通攻击',
                    false,
                );
                ret = false;
                break;
            }
        } while (false);
        return ret;
    }
    hideHarmInfo() {
        for (var i_2 = 0; i_2 < 2; i_2++) {
            var bar = this._battleLayer.seekCompByName(cc.ProgressBar, 'info/bar' + i_2, this._rootNode);
            bar.node.active = false;
        }
        for (var i = 0; i < 2; i++) {
            var bar = this._battleLayer.seekCompByName(cc.ProgressBar, 'info/bar2', this._rootNode);
            var lab = this._battleLayer.seekCompByName(cc.Label, 'info/label' + i, this._rootNode);
            lab.node.active = false;
            1 == i && (bar.progress = this.hp_cur() / this.hp());
        }
    }
    createInfoNode() {
        var node1 = new cc.Node();
        node1.name = 'info';
        node1.setAnchorPoint(0, 1);
        node1.setContentSize(64, 64);
        node1.position = cc.v3(0, 0);
        node1.zIndex = 1;
        node1.parent = this._rootNode;
        var idxs = [3, 5];
        switch (this.type(true)) {
            case Config.UNIT_TYPE.MINE:
                idxs.push(2);
                break;
            case Config.UNIT_TYPE.FRIEND:
                idxs.push(0);
                break;
            default:
                idxs.push(this._unit.isFamous() ? 4 : 1);
        }
        for (var i = 0; i < 3; i++) {
            var node3 = new cc.Node();
            node3.name = 'bar' + i;
            node3.parent = node1;
            node3.position = cc.v3(0, -23);
            var proc = node3.addComponent(cc.ProgressBar);
            proc.mode = cc.ProgressBar.Mode.HORIZONTAL;
            var node4 = new cc.Node();
            node4.parent = node3;
            var sp = node4.addComponent(cc.Sprite);
            sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            sp.type = cc.Sprite.Type.SLICED;
            sp.spriteFrame = this._battleLayer.hpbars[idxs[i]];
            node4.setContentSize(44, 3);
            proc.barSprite = sp;
            proc.totalLength = 44;
            proc.progress = 1;
            node4.position = cc.v3(-22, 0, 0);
            2 != i && (node3.active = false);
        }
        for (var i = 0; i < 2; i++) {
            var node2 = new cc.Node();
            node2.parent = node1;
            node2.name = 'label' + i;
            node2.setContentSize(48, 15);
            if (0 == i) {
                node2.setAnchorPoint(1, 1);
                node2.position = cc.v3(24, 20);
            } else {
                node2.setAnchorPoint(1, 0);
                node2.position = cc.v3(24, -24);
            }
            var lab = node2.addComponent(cc.Label);
            lab.fontSize = 12;
            lab.lineHeight = 12;
            lab.horizontalAlign = cc.Label.HorizontalAlign.RIGHT;
            if (0 == i) {
                lab.verticalAlign = cc.Label.VerticalAlign.TOP;
                lab.string = '100%';
            } else {
                lab.verticalAlign = cc.Label.VerticalAlign.BOTTOM;
                lab.string = '45';
            }
            node2.active = false;
        }
    }
    refMask(p) {
        void 0 === p && (p = null);
        do {
            p || (p = this.pos());
            var dx = this._battleLayer.getBattleTerrain(p.x, p.y);
            if (dx == Config.TERRAIN.UNKNOW) break;
            if (this._terrain == dx) break;
            this._terrain = dx;
            var mask2 = -1;
            var terrain = Model.instance().getTerrainInfo(dx);
            terrain && terrain.hasOwnProperty('mask') && (mask2 = terrain.mask);
            if (mask2 != this._maskIndex) {
                this._maskIndex = mask2;
                var mask = this._mask_node.getComponent(cc.Mask);
                if (!mask) {
                    mask = this._mask_node.addComponent(cc.Mask);
                    mask.enabled = true;
                    mask.alphaThreshold = 0.5;
                    mask.inverted = true;
                    mask.type = cc.Mask.Type.IMAGE_STENCIL;
                }
                var b = -1 != mask2;
                mask.enabled = b;
                b && (mask.spriteFrame = Manager.getManager().getCurScene().mask[mask2]);
            }
            var have_ship = false;
            terrain && terrain.hasOwnProperty('ship') && (have_ship = terrain.ship);
            have_ship ? this._createShip() : this._chuan && (this._chuan.node.active = false);
        } while (false);
    }
    _createShip() {
        if (this._chuan) {
            this._chuan.node.active = true;
            return;
        }
        var node = new cc.Node();
        node.parent = this._rootNode;
        var anime = UIFrame.CreateAnime(node, this._battleLayer.chuan, [this._battleLayer.chuan_atlas], [12336], 0, 3);
        this._chuan = anime;
        var as = anime.play('anime_' + this.dir());
        as.wrapMode = cc.WrapMode.Loop;
    }
    setPosFast(x, y) {
        this._x = x;
        this._y = y;
    }
    setDirFast(dir) {
        this._dir = dir >= Config.DIR.UP && dir <= Config.DIR.LEFT ? dir : Config.DIR.DOWN;
    }
    setPos(x, y) {
        do {
            if (this.x() == x && this.y() == y) break;
            var p2 = this.pos();
            this.setPosFast(x, y);
            this._rootNode.zIndex = y + 1;
            var p22 = this._battleLayer._countPos(x, y);
            this._rootNode.position = cc.v3(p22.x, p22.y);
            this.refMask();
            this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.POS, {
                old_pos: p2,
            });
        } while (false);
    }
    addChild(node) {
        node.parent = this._rootNode;
    }
    finalPos() {
        return this._rootNode.position;
    }
    notifyChange(flag, exData) {
        void 0 === exData && (exData = void 0);
        exData || (exData = {});
        exData.c = this;
        exData.flag = flag;
        Manager.getManager().dispatchEvent('CHARACTER_CHANGE', exData, true);
    }
    node() {
        return this._rootNode;
    }
    getArmature() {
        return this._node.getComponent(cc.Animation);
    }
    anime() {
        return this._anime;
    }
    setDir(dir) {
        this._dir = dir;
        this.defaultAction(dir);
    }
    setAction(action, dir, loop) {
        void 0 === dir && (dir = -1);
        void 0 === loop && (loop = false);
        do {
            if (!this.isExist()) break;
            if (action == BattleConfg.BATTLE_ACTION.STAND) {
                this.defaultAction(dir);
                return;
            }
            if (
                this.setAction2(action, {
                    dir: dir,
                    loop: loop,
                    func: () => {
                        this._battleLayer.resume();
                    },
                })
            ) {
                this._battleLayer.centerUnit(this);
                this._battleLayer.pause();
            }
        } while (false);
    }
    setAction2(action, data) {
        void 0 === data && (data = null);
        var ret = false;
        var _loop_1 = function () {
            var anime;
            var dir = -1;
            var loop = false;
            if (data) {
                data.hasOwnProperty('dir') && (dir = data.dir);
                data.hasOwnProperty('loop') && (loop = data.loop);
            }
            if (action == BattleConfg.BATTLE_ACTION.UNKNOW) {
                action = this_1._anime;
                loop = this_1._isLoop;
            }
            dir < 0 && (dir = this_1.dir());
            if (loop && action == this_1._anime && dir == this_1.dir()) return 'break';
            var change_dir = false;
            if (this_1.dir() != dir) {
                this_1.setDirFast(dir);
                change_dir = true;
            }
            this_1._anime = action;
            this_1._isLoop = loop;
            anime = this_1._node.getComponent(cc.Animation);
            if (change_dir && this_1._chuan) {
                var as = this_1._chuan.play('anime_' + this_1.dir());
                as.wrapMode = cc.WrapMode.Loop;
            }
            var actionData = this_1._battleLayer.BRAnime.json;
            var name = void 0;
            name = actionData.hasOwnProperty('anime' + action + '_0')
                ? 'anime' + this_1._anime + '_' + this_1.dir()
                : 'anime' + this_1._anime;
            var animeState = anime.play(name);
            animeState.wrapMode = loop ? cc.WrapMode.Loop : cc.WrapMode.Normal;
            data &&
                data.hasOwnProperty('func') &&
                !loop &&
                anime.once(cc.Animation.EventType.FINISHED, function (d1, d2) {
                    data.func();
                });
            data &&
                data.hasOwnProperty('hit') &&
                (anime['__cb0'] = function (val) {
                    if ('hit' == val) {
                        anime['__cb0'] = void 0;
                        data.hit();
                    }
                });
            ret = true;
        };
        var this_1 = this;
        do {
            var state_1 = _loop_1();
            if ('break' === state_1) break;
        } while (false);
        return ret;
    }
    backMove(p1) {
        var p2 = this.pos();
        var x = p2.x - p1.x;
        var y = p2.y - p1.y;
        x < 0 ? (x = -1) : x > 0 && (x = 1);
        y < 0 ? (y = -1) : y > 0 && (y = 1);
        var v = 0.08;
        var pos = cc.v2(p2.x + x, p2.y + y);
        this._rootNode.runAction(
            cc.sequence(
                cc.moveTo(v, this._battleLayer._countPos(pos.x, pos.y)),
                cc.callFunc(() => {
                    this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.POS, {
                        old_pos: pos,
                    });
                    this._rootNode.zIndex = pos.y + 1;
                    this.refMask(pos);
                    var sound;
                    do {
                        var terrain = Model.instance().getTerrainInfo(this._terrain);
                        if (terrain && terrain.hasOwnProperty('sound')) {
                            sound = terrain.sound;
                            break;
                        }
                        sound = this.moveSound();
                    } while (false);
                    this._battleLayer.playSoundEffect(sound);
                    this.setPos(pos.x, pos.y);
                }),
            ),
        );
    }
    move(x, y, dir) {
        do {
            if (!this.isExist()) break;
            var p = this._battleLayer.findEmptyPos(this, cc.v2(x, y));
            x = p.x;
            y = p.y;
            if (!this._battleLayer.isDraw()) {
                this.setPos(x, y);
                break;
            }
            var list = this._battleLayer.AStar(this, x, y, 1);
            if (!list) break;
            this._battleLayer.pause();
            this.move2(list, () => {
                this.defaultAction(dir);
                this._battleLayer.resume();
            });
        } while (false);
    }
    move2(list, func) {
        this._lastDir = -1;
        var v = this._unit.skill(Config.SKILL_TYPE.TJYD);
        v &&
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，移动时无视对方ZOC',
                false,
            );
        v = 0.08;
        this.moveSpeed() || (v *= 2);
        var duration = v;
        var cur = list[0];
        var size = list.length;
        var dir = -1;
        var dis = 0;
        var ary = [];
        var _loop_2 = (i) => {
            var p = list[i];
            var dir2;
            dir2 = p.x == cur.x ? (p.y > cur.y ? 2 : 0) : p.x > cur.x ? 1 : 3;
            if (dir == dir2) dis++;
            else {
                -1 != dir && ary.push(cc.moveTo(dis * duration, this_2._battleLayer._countPos(cur.x, cur.y)));
                ary.push(
                    cc.callFunc(() => {
                        this.setAction2(BattleConfg.BATTLE_ACTION.MOVE, {
                            dir: dir2,
                            loop: true,
                        });
                    }, dir2),
                );
                dir = dir2;
                dis = 1;
            }
            cur = p;
        };
        var this_2 = this;
        for (var i = 1; i < size; i++) _loop_2(i);
        ary.push(cc.moveTo(dis * duration, this._battleLayer._countPos(cur.x, cur.y)));
        ary.push(cc.delayTime(0.1));
        ary.push(
            cc.callFunc(() => {
                this.defaultAction();
                if (this._handle) {
                    var c_1 = this._node.getComponent(cc.Animation);
                    c_1.unschedule(this._handle);
                    this._handle = null;
                }
                var p = this._battleLayer._countPos2(this._rootNode.position);
                this.setPos(p.x, p.y);
                func();
            }),
        );
        this._moveCount = 0;
        var c = this._node.getComponent(cc.Animation);
        var disxx = this.moveSpeed() ? 4 : 2;
        c.schedule(
            (this._handle = () => {
                this._battleLayer.centerUnit(this);
                var p = this._rootNode.position;
                var pos = this._battleLayer._countPos2(p);
                this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.MOVE, {
                    pos: pos,
                });
                this._rootNode.zIndex = pos.y + 1;
                this.refMask(pos);
                var sound;
                do {
                    var terrain = Model.instance().getTerrainInfo(this._terrain);
                    if (terrain && terrain.hasOwnProperty('sound')) {
                        sound = terrain.sound;
                        break;
                    }
                    sound = this.moveSound();
                } while (false);
                if (0 == this._moveCount || this._lastSound != sound) {
                    this._lastSound = sound;
                    this._battleLayer.playSoundEffect(sound);
                    this._moveCount = 0;
                }
                this._moveCount++;
                this._moveCount %= disxx;
            }),
            duration,
            size - 2,
            duration,
        );
        this._rootNode.runAction(cc.sequence(ary));
    }
    setVisible(b) {
        this._rootNode.active = b;
        this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.VISIBLE);
    }
    visible() {
        return this._rootNode.active;
    }
    clearAllState() {
        this._status = {};
    }
    isAction() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isMeihuo() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isZhongDu() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isFengZhou() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isMaBi() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isHunLuan() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    isMiShi() {
        return this.status(BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS) != BattleConfg.UNIT_STATUS_LIFT.NORMAL;
    }
    subStateRound() {
        var ret = [];
        for (var i = 0; i <= BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS; i++) {
            var key = String(i);
            if (!this._status.hasOwnProperty(key)) continue;
            var status = this._status[key];
            status.round--;
            status.round < 1 &&
                ret.push({
                    state: i,
                    remove: true,
                });
        }
        return ret;
    }
    setStateRound(data) {
        var modify = false;
        var state = data.state;
        do {
            if (data.hasOwnProperty('lift')) {
                var lift = data.lift;
                if (1 == lift && this._status.hasOwnProperty(state)) {
                    delete this._status[state];
                    modify = true;
                    break;
                }
            }
            if (data.hasOwnProperty('remove') && data.remove) {
                if (this.status(state) == BattleConfg.UNIT_STATUS_LIFT.NORMAL) break;
                delete this._status[state];
                modify = true;
                break;
            }
            var v = Model.instance().stateExInfoByIdx(state);
            var round = void 0;
            do {
                if (v.hasOwnProperty('round')) {
                    round = v.round;
                    break;
                }
                round = Tool.random(1, 3);
            } while (false);
            data.hasOwnProperty('round') && (round += data.round);
            do {
                var guilv = this.unit().skill(Config.SKILL_TYPE.GUILV);
                if (!guilv) break;
                if (state == BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS) {
                    this._battleLayer.notify(
                        2,
                        this.unit().name() +
                            ' 发动【' +
                            guilv.name +
                            '】，混乱状态只持续一回合',
                    );
                    round = 1;
                    break;
                }
                if (
                    state == BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS ||
                    state == BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS
                ) {
                    this._battleLayer.notify(
                        2,
                        this.unit().name() +
                            ' 发动【' +
                            guilv.name +
                            '】，麻痹、禁咒状态只持续两回合',
                    );
                    round = 2;
                    break;
                }
            } while (false);
            this._status.hasOwnProperty(state) || (modify = true);
            var d7 = {
                state: state,
                round: round,
            };
            data.hasOwnProperty('lift') && (d7['lift'] = data['lift']);
            this._status[state] = d7;
        } while (false);
        !modify ||
            (state != BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS && state != BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS) ||
            this.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.ACTION);
    }
    retireMessage() {
        var ret = null;
        this._enabledRetreatInfo && (ret = this.unit().retireMessage());
        return ret;
    }
    countDir(target) {
        if (this == target) return this._dir;
        var p1 = this.pos();
        var p2 = target.pos();
        var dx = Math.abs(p2.x - p1.x);
        var dy = Math.abs(p2.y - p1.y);
        var dir;
        dir = dy > dx ? (p1.y > p2.y ? 0 : 2) : p1.x > p2.x ? 3 : 1;
        return dir;
    }
    showHarmNum(info) {
        do {
            var isHp = true;
            var harm = void 0;
            if (info.hasOwnProperty('mp_add')) {
                isHp = false;
                harm = info.mp_add;
            } else info.hasOwnProperty('hp_add') && (harm = info.hp_add);
            if (void 0 == harm) break;
            this.clsHarmNum();
            var node = new cc.Node();
            node.parent = this._rootNode.parent;
            node.name = 'harmNum';
            node.zIndex = 999;
            var p = this._rootNode.position;
            node.setContentSize(48, 24);
            isHp ? node.setPosition(cc.v3(p.x - 24, p.y + 24)) : node.setPosition(cc.v3(p.x + 24, p.y + 24));
            var lab = node.addComponent(cc.Label);
            lab.horizontalAlign = cc.Label.HorizontalAlign.LEFT;
            lab.verticalAlign = cc.Label.VerticalAlign.TOP;
            lab.enableBold = true;
            lab.fontSize = 24;
            lab.lineHeight = 24;
            lab.string = String(Math.abs(harm));
            isHp || (lab.node.color = cc.color(224, 224, 0));
            var lo = node.addComponent(cc.LabelOutline);
            lo.color = cc.color(9212044);
            lo.width = 1;
            this._harmNum = node;
        } while (false);
    }
    clsHarmNum() {
        if (!this._harmNum) return;
        this._harmNum.destroy();
        this._harmNum = void 0;
    }
    hitareaIdx() {
        var idx;
        do {
            do {
                var v_10 = this.unit().skill(Config.SKILL_TYPE.WUSHENG);
                if (v_10) {
                    idx = v_10.hitareas[this._battleLayer.weather()];
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            v_10.name +
                            "】，攻击范围变为'" +
                            Model.instance().attackRangeName(idx) +
                            "'",
                        false,
                    );
                    break;
                }
                v_10 = this.unit().skill(Config.SKILL_TYPE.BINI);
                if (v_10) {
                    idx = v_10.hitarea;
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            v_10.name +
                            "】，攻击范围变为'" +
                            Model.instance().attackRangeName(idx) +
                            "'",
                        false,
                    );
                    break;
                }
                idx = this._unit.hitarea();
            } while (false);
            var v = this.unit().skill(Config.SKILL_TYPE.YUNLIE);
            if (v) {
                var v2 = Model.instance().atkAreaUpgrade(idx);
                if (v2 == idx) break;
                idx = v2;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        v.name +
                        "】，攻击范围变为'" +
                        Model.instance().attackRangeName(idx) +
                        "'",
                    false,
                );
                break;
            }
            v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.FUZUO, 5);
            if (v) {
                var c2 = v.c;
                v = v.v;
                var v2 = Model.instance().atkAreaUpgrade(idx);
                if (v2 == idx) break;
                idx = v2;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 处于' +
                        c2.unit().name() +
                        '【' +
                        v.name +
                        "】光环内，攻击范围增益为'" +
                        Model.instance().attackRangeName(idx) +
                        "'",
                    false,
                );
                break;
            }
            v = this._battleLayer.testGuangHuan(this, Config.SKILL_TYPE.SXLZ, 6);
            if (v) {
                var c2 = v.c;
                v = v.v;
                idx = v.hitarea1;
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 处于' +
                        c2.unit().name() +
                        '的【' +
                        v.name +
                        "】光环内，攻击范围变为'" +
                        Model.instance().attackRangeName(idx) +
                        "'",
                    false,
                );
            }
        } while (false);
        return idx;
    }
    effarea() {
        var ret = Config.EFFECT_RANGE.ZHUORE;
        var v = this.unit().skill(Config.SKILL_TYPE.CTGJ);
        if (v) {
            ret = v.effarea;
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    "】，攻击效果范围为'" +
                    Model.instance().getAttEffAreaName(ret) +
                    "'",
                false,
            );
        }
        return ret;
    }
    defaultAction(dir) {
        void 0 === dir && (dir = -1);
        var action = BattleConfg.BATTLE_ACTION.STAND;
        var loop = true;
        do {
            if (!this.visible()) break;
            var s1 = this.isZhongDu();
            if (this.hp_cur() < 0.2 * this.hp()) {
                if (this.isAction()) {
                    if (s1) {
                        action = BattleConfg.BATTLE_ACTION.XU_RUO_ZD;
                        break;
                    }
                    action = BattleConfg.BATTLE_ACTION.XU_RUO_ACTION;
                    loop = false;
                    break;
                }
                var s2 = this.isMaBi();
                if (s1 && s2) {
                    action = BattleConfg.BATTLE_ACTION.CHUAN_QI_ZD_MB;
                    break;
                }
                if (s1) {
                    action = BattleConfg.BATTLE_ACTION.CHUAN_QI_ZD;
                    break;
                }
                if (s2) {
                    action = BattleConfg.BATTLE_ACTION.CHUAN_QI_MB;
                    break;
                }
                action = BattleConfg.BATTLE_ACTION.CHUAN_QI;
            } else {
                if (this.isAction()) {
                    if (s1) {
                        action = BattleConfg.BATTLE_ACTION.STAND_UP_ZD;
                        break;
                    }
                    action = BattleConfg.BATTLE_ACTION.STAND_UP_ACTION;
                    loop = false;
                    break;
                }
                var s2 = this.isMaBi();
                if (s1 && s2) {
                    action = BattleConfg.BATTLE_ACTION.STAND_ZD_MB;
                    break;
                }
                if (s1) {
                    action = BattleConfg.BATTLE_ACTION.STAND_ZD;
                    break;
                }
                if (s2) {
                    action = BattleConfg.BATTLE_ACTION.STAND_MB;
                    break;
                }
                action = BattleConfg.BATTLE_ACTION.STAND;
            }
        } while (false);
        this.setAction2(action, {
            dir: dir,
            loop: loop,
        });
    }
    setStateAnimeVisible(v) {
        this._state_meff && (this._state_meff.active = v);
    }
    refStateAnime() {
        do {
            var ss = [];
            var i = 0;
            var flag = 0;
            for (
                var state = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                state <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                state++
            ) {
                if (this.status(state) != BattleConfg.UNIT_STATUS_LIFT.NORMAL) {
                    flag |= 1 << i;
                    ss.push(i);
                    if (ss.length > 1) break;
                }
                i++;
            }
            if (flag == this._lastRefState) {
                this._state_meff && !this._state_meff.active && (this._state_meff.active = true);
                break;
            }
            this._lastRefState = flag;
            if (this._state_meff) {
                this._state_meff.destroy();
                this._state_meff = void 0;
            }
            if (ss.length < 1) break;
            var node2 = new cc.Node();
            node2.name = 'status';
            node2.parent = this._rootNode;
            node2.setContentSize(cc.size(48, 48));
            node2.addComponent(cc.Sprite);
            this._state_meff = node2;
            var frames = [];
            var fs = Manager.getManager().getCurScene();
            var t1 = fs.state_texture[ss[0]];
            if (1 == ss.length) {
                frames.push(new cc.SpriteFrame(t1, cc.rect(0, 0, 16, 16)));
                frames.push(new cc.SpriteFrame(t1, cc.rect(0, 0, 16, 16)));
            } else {
                var t2 = fs.state_texture[ss[1]];
                frames.push(new cc.SpriteFrame(t1, cc.rect(0, 0, 16, 16)));
                frames.push(new cc.SpriteFrame(t2, cc.rect(0, 0, 16, 16)));
            }
            var position = [];
            var pos = [
                [-16, 16],
                [16, 16],
            ];
            var frame = 0;
            var dt = 1 / 3;
            for (var i_3 = 0; i_3 < 2; i_3++) {
                position.push({
                    frame: frame,
                    curve: 'constant',
                    value: pos[i_3],
                });
                frame += dt;
            }
            var clip = cc.AnimationClip.createWithSpriteFrames(frames, 3);
            clip.curveData.props = {
                position: position,
            };
            clip.name = 'anime_state';
            clip.wrapMode = cc.WrapMode.Loop;
            var anime = node2.addComponent(cc.Animation);
            anime.addClip(clip);
            anime.play('anime_state');
        } while (false);
    }
    isCanLan() {
        return this.mp_cur() < Math.floor(this.mp() * (this.unit().isFamous() ? 0.4 : 0.2));
    }
    isCanXue() {
        return this.hp_cur() < Math.floor(this.hp() * (this.unit().isFamous() ? 0.4 : 0.2));
    }
    canBack(p1) {
        var ret = false;
        do {
            var p2 = this.pos();
            var x = 0;
            p2.x != p1.x && (x = p2.x - p1.x < 0 ? -1 : 1);
            var y = 0;
            p2.y != p1.y && (y = p2.y - p1.y < 0 ? -1 : 1);
            var x1 = p2.x + x;
            if (!(x1 >= 0 && x1 < this._battleLayer.mapW())) break;
            var y1 = p2.y + y;
            if (!(y1 >= 0 && y1 < this._battleLayer.mapH())) break;
            var b = this._battleLayer.searchUnitByPos(x1, y1, 0);
            if (b) break;
            var expend = this.getArmTerrain(this._battleLayer.getBattleTerrain(x1, y1)).expend;
            if (255 == expend) break;
            ret = true;
        } while (false);
        return ret;
    }
    hp() {
        var v = this._unit.hp() + this._attr(Config.UNIT_ATTR_NAME.HP);
        return Math.max(0, v);
    }
    mp() {
        var v = this._unit.mp() + this._attr(Config.UNIT_ATTR_NAME.MP);
        return Math.max(0, v);
    }
    show(x, y, dir, flag) {
        void 0 === x && (x = -1);
        void 0 === y && (y = -1);
        void 0 === dir && (dir = -1);
        void 0 === flag && (flag = 0);
        do {
            if (this.visible()) break;
            x < 0 && (x = this.x());
            y < 0 && (y = this.y());
            var p2 = this._battleLayer.findEmptyPos(this, cc.v2(x, y));
            this.setPosFast(-1, -1);
            this.setVisible(true);
            if (this.hp_cur() < 1) {
                this.setCurHp(this.hp());
                this.setCurMp(this.mp());
                this.clearAllState();
                this.refStateAnime();
            }
            this.setPos(p2.x, p2.y);
            this._battleLayer.centerUnit(this);
            if (1 & flag) {
                this._battleLayer.pause();
                this.setAction2(BattleConfg.BATTLE_ACTION.FU_HUO, {
                    dir: dir,
                    func: () => {
                        this.setOhterNodeVisible(true);
                        this.defaultAction();
                        this._battleLayer.resume();
                    },
                });
            } else {
                this.setOhterNodeVisible(true);
                this.defaultAction(dir);
                this._battleLayer.playSoundEffect(Config.SOUND_INDEX.UNIT_SHOW);
                this._battleLayer.pause();
                this._battleLayer.scheduleOnce(() => {
                    this._battleLayer.resume();
                }, 0.2);
            }
        } while (false);
    }
    hide(flag) {
        void 0 === flag && (flag = BattleConfg.HIDE_TYPE.CHE_LI);
        if (!this.visible()) return;
        this._battleLayer.pause();
        var helper = createCoroutine();
        ControlScript.ctrlUnitHide(helper);
        helper.next({
            delegate: this._battleLayer,
            units: [this],
            helper: helper,
            flag: flag,
            func: this._battleLayer.resume.bind(this._battleLayer),
        });
    }
    setArm(arm) {
        var _loop_3 = () => {
            this_3._unit.setArm(arm);
            var avatar = BattleUnit.countBattleAvatar(this_3._unit, this_3.type());
            if (this_3._avatar == avatar) return 'break';
            this_3._battleLayer.pause();
            this_3._battleLayer._loadUnitRes(avatar, (res) => {
                this.changeAvatar(avatar, res);
                this._battleLayer.resume();
            });
        };
        var this_3 = this;
        do {
            var state_2 = _loop_3();
            if ('break' === state_2) break;
        } while (false);
    }
    setStatus(attr) {
        var e_15, _a;
        do {
            if (!this.isExist()) break;
            var states = [];
            var hp = 0;
            var mp = 0;
            try {
                for (
                    var attr_1 = ((e_15 = void 0), __values(attr)), attr_1_1 = attr_1.next();
                    !attr_1_1.done;
                    attr_1_1 = attr_1.next()
                ) {
                    var vs = attr_1_1.value;
                    var k = vs[0];
                    var v = vs[1];
                    if (k <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS) {
                        states.push({
                            state: k,
                            lift: v,
                        });
                        continue;
                    }
                    if (k <= BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS) {
                        states.push({
                            state: k,
                            remove: !v,
                        });
                        continue;
                    }
                    if (k == BattleConfg.BATTLE_UNIT_STATUS.HP) {
                        hp = v;
                        continue;
                    }
                    if (k == BattleConfg.BATTLE_UNIT_STATUS.MP) {
                        mp = v;
                        continue;
                    }
                }
            } catch (e_15_1) {
                e_15 = {
                    error: e_15_1,
                };
            } finally {
                try {
                    attr_1_1 && !attr_1_1.done && (_a = attr_1.return) && _a.call(attr_1);
                } finally {
                    if (e_15) throw e_15.error;
                }
            }
            var charinfo = {};
            states.length > 0 && ControlScript.setCharInfoBykey(charinfo, this, 'states', states);
            if (0 != hp) {
                ControlScript.setCharInfoBykey(charinfo, this, 'hp', this.hp_cur());
                this.addHpCur(hp);
            }
            if (0 != mp) {
                ControlScript.setCharInfoBykey(charinfo, this, 'mp', this.mp_cur());
                this.addMpCur(mp);
            }
            if (charinfo.hasOwnProperty('index')) {
                this._battleLayer.pause();
                var helper = createCoroutine();
                ControlScript.jiesuan(helper);
                helper.next({
                    delegate: this._battleLayer,
                    datas: charinfo,
                    helper: helper,
                    func: this._battleLayer.resume.bind(this._battleLayer),
                });
            }
        } while (false);
    }
    heightLight() {
        var _loop_4 = () => {
            this_4._battleLayer.centerUnit(this_4);
            this_4._battleLayer.pause();
            this_4._battleLayer.addLayer(Battle.LAYER.BattleUnitInfoLayer, {
                unit: this_4,
                flag: 0,
            });
            var node = new cc.Node();
            node.parent = this_4._battleLayer.map.node;
            node.position = this_4.finalPos();
            node.setContentSize(Config.TITLE_SIZE, Config.TITLE_SIZE);
            var sp2 = node.addComponent(cc.Sprite);
            sp2.spriteFrame = this_4._battleLayer.areas[BattleConfg.HITAREA_INDEX.RED];
            var ary = [];
            for (var i = 0; i < 4; i++) {
                ary.push(cc.delayTime(0.3));
                ary.push(cc.hide());
                ary.push(cc.delayTime(0.3));
                ary.push(cc.show());
            }
            ary.push(
                cc.callFunc(() => {
                    node.destroy();
                    this._battleLayer.removeLayer(Battle.LAYER.BattleUnitInfoLayer);
                    this._battleLayer.resume();
                }),
            );
            node.runAction(cc.sequence(ary));
        };
        var this_4 = this;
        do {
            _loop_4();
        } while (false);
    }
    getAtkStatus() {
        var status = [];
        var v = this._unit.skill(Config.SKILL_TYPE.FSGJ);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，可使目标混乱',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.MBGJ);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，攻击命中后使目标麻痹',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.GANRAN);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() + ' 发动【' + v.name + '】，可使目标中毒',
            );
            do {
                v = this._unit.skill(Config.SKILL_TYPE.JIEPI);
                if (v) {
                    this._battleLayer.notify(
                        3,
                        this._unit.name() +
                            ' 发动【' +
                            v.name +
                            '】，攻击中毒效果被抵消',
                    );
                    break;
                }
                status.push({
                    state: BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                });
            } while (false);
        }
        v = this._unit.skill(Config.SKILL_TYPE.LUANZHEN);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，可使目标移动力状态下降',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS,
                lift: BattleConfg.UNIT_STATUS_LIFT.DOWN,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.CANZHI);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，可使目标精神力状态下降',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.SPR_STATUS,
                lift: BattleConfg.UNIT_STATUS_LIFT.DOWN,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.POFANG);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，可使目标防御力状态下降',
            );
            var round = 0;
            var manghun = this._unit.skill(Config.SKILL_TYPE.MANGHUN);
            if (manghun) {
                this._battleLayer.notify(
                    3,
                    this._unit.name() +
                        ' 发动【' +
                        manghun.name +
                        '】，破坏防御力效果增加' +
                        manghun.v +
                        '回合',
                );
                round += manghun.v;
            }
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                round: round,
                lift: 0,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.PHBF);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，可使目标爆发状态下降',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.CRI_STATUS,
                lift: 0,
            });
        }
        v = this._unit.skill(Config.SKILL_TYPE.QINGGUO);
        if (v) {
            this._battleLayer.notify(
                3,
                this._unit.name() +
                    ' 发动【' +
                    v.name +
                    '】，可使目标士气状态下降',
            );
            status.push({
                state: BattleConfg.BATTLE_UNIT_STATUS.MOR_STATUS,
                lift: 0,
            });
        }
        return status;
    }
    countAtkHarm(target, flag) {
        var e_16, _a;
        var targets = this._battleLayer.filterEffAreaUnit(this, target, this.effarea(), 42);
        targets.length > 0 && (flag |= BattleConfg.ATTACK_FLAG.HAVE_CT);
        var is_crit = this.count_crit_rate(target);
        is_crit && (flag |= BattleConfg.ATTACK_FLAG.CRIT);
        var harm7 = 0;
        var exTargets2 = [];
        var flag7 = 0;
        do {
            var flag9 = this._battleLayer.testUnit(this, target);
            if (flag9) break;
            flag7 |= 1;
            if (!this.count_hitRate(target, flag)) break;
            harm7 = this.count_attackHarm(target, flag);
            var v = target.unit().skill(Config.SKILL_TYPE.JLDL);
            if (!v) break;
            if (harm7 < target.unit().lv()) break;
            if (target.isHunLuan()) break;
            var targets4 = this._battleLayer.filterHitAreaUnit(target, target.hitareaIdx(), 2);
            if (!targets4 || targets4.length < 1) break;
            var idx = targets4.indexOf(this);
            if (-1 != idx) {
                targets4.splice(idx, 1);
                if (targets4.length < 1) break;
            }
            targets4.length > 1 &&
                targets4.sort(function (a, b) {
                    return a.hp_cur() - b.hp_cur();
                });
            var harm2 = Math.floor((harm7 * v.v) / 100);
            harm7 -= harm2;
            var target5 = targets4[0];
            this._battleLayer.notify(
                3,
                target.unit().name() +
                    ' 发动【' +
                    v.name +
                    '】，转移' +
                    v.v +
                    '%伤害(' +
                    Math.floor(harm2) +
                    ')给' +
                    target5.unit().name(),
                false,
            );
            exTargets2.unshift({
                target: target5,
                harm: harm2,
            });
        } while (false);
        if (targets)
            try {
                for (
                    var targets_1 = __values(targets), targets_1_1 = targets_1.next();
                    !targets_1_1.done;
                    targets_1_1 = targets_1.next()
                ) {
                    var target2 = targets_1_1.value;
                    exTargets2.push({
                        target: target2,
                        harm: this.count_attackHarm(target2, flag | BattleConfg.ATTACK_FLAG.CTGJ),
                    });
                }
            } catch (e_16_1) {
                e_16 = {
                    error: e_16_1,
                };
            } finally {
                try {
                    targets_1_1 && !targets_1_1.done && (_a = targets_1.return) && _a.call(targets_1);
                } finally {
                    if (e_16) throw e_16.error;
                }
            }
        1 & flag7 &&
            exTargets2.unshift({
                target: target,
                harm: harm7,
            });
        return {
            targets: exTargets2,
            flag: flag,
        };
    }
}
export default BattleUnit;
