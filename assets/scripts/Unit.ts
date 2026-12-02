import * as EngineCfg from './EngineCfg';
import * as Manager from './Manager';
import * as Config from './Config';
import Instance from './Instance';
import Item from './Item';
import Model from './Model';
import Tool from './Tool';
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
class Unit {
    constructor(id) {
        this._skills = {};
        this._src_magics = [];
        this._id = 0;
        this._lv = 0;
        this._exp = 0;
        this._arm = 0;
        this._mine_flag = false;
        this._leave = false;
        this._modify = false;
        this._id = id;
    }
    save(data) {
        data[String(Config.UNIT_ATTR_NAME.UNIT_LEVEL)] = this._lv;
        data[String(Config.UNIT_ATTR_NAME.UNIT_EXP)] = this._exp;
        data[String(Config.UNIT_ATTR_NAME.ARM)] = this._arm;
        data[String(Config.UNIT_ATTR_NAME.MINE_FLAG)] = this._mine_flag;
        this._leave && (data['leave'] = true);
        data['id'] = this._id;
        var equips = {};
        for (var i = 0; i < 3; i++) {
            var item = this._equips[i];
            if (item) {
                var ary = [];
                item.save(ary);
                equips[String(i)] = ary;
            }
        }
        Tool.len(equips) > 0 && (data['equips'] = equips);
        var sk = {};
        var skills = this.skills();
        for (var key in skills) {
            var info = skills[key];
            if (!info.hasOwnProperty('temp')) continue;
            sk[key] = info.temp;
        }
        Tool.len(sk) > 0 && (data['skill'] = sk);
        data['upgrade_attr'] = this._upgrade_attr;
        this._add_attr && Tool.len(this._add_attr) > 0 && (data['add_attr'] = this._add_attr);
    }
    setExSkill(skills) {
        this._ex_skill = skills;
        this.modify();
    }
    static createWithData(data) {
        var unit = new Unit(data['id']);
        unit._lv = data[String(Config.UNIT_ATTR_NAME.UNIT_LEVEL)];
        unit._exp = data[String(Config.UNIT_ATTR_NAME.UNIT_EXP)];
        unit._arm = data[String(Config.UNIT_ATTR_NAME.ARM)];
        unit._mine_flag = data[String(Config.UNIT_ATTR_NAME.MINE_FLAG)];
        var key = 'leave';
        data.hasOwnProperty(key) && (unit._leave = data[key]);
        var equips = [void 0, void 0, void 0];
        if (data.hasOwnProperty('equips')) {
            var d3 = data['equips'];
            for (var key_1 in d3) equips[Number(key_1)] = Item.createWithData(d3[key_1]);
        }
        unit._equips = equips;
        unit._upgrade_attr = data.upgrade_attr;
        data.hasOwnProperty('add_attr') && (unit._add_attr = data.add_attr);
        unit.refMagick(0, unit.lv());
        unit.modify(true);
        do {
            var sv = data.skill;
            if (!sv) break;
            var info = unit.skills();
            if (!info) break;
            for (var key_2 in sv) {
                if (!info.hasOwnProperty(key_2)) continue;
                info[key_2].temp = sv[key_2];
            }
        } while (false);
        return unit;
    }
    modify(atonce) {
        void 0 === atonce && (atonce = false);
        this._modify = true;
        atonce
            ? this._update()
            : Manager.getManager().addCmd(this, EngineCfg.CMDS.CALL_FUNC, [this._update.bind(this)]);
    }
    _update() {
        var e_1, _a, e_2, _b, e_3, _c, e_4, _d;
        if (!this._modify) return;
        this._modify = false;
        var append_attr = {};
        var skills = {};
        this._ex_skill && this._pushSkill(skills, this._ex_skill);
        for (var i = 0; i < 3; i++) {
            var item = this._equips[i];
            if (!item) continue;
            this._appendAttr(append_attr, item.attrs());
            this._pushSkill(skills, item.skills());
        }
        var arm_skill = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.FUNCTION);
        if (arm_skill) {
            var skill = Manager.getManager().callPyScript(
                arm_skill,
                {
                    model: Model.instance(),
                },
                [this],
            );
            this._pushSkill(skills, skill);
        }
        var unit_skill = this.data(Config.UNIT_ATTR_NAME.FUNCTION);
        if (unit_skill) {
            var data = Manager.getManager().callPyScript(
                unit_skill,
                {
                    model: Model.instance(),
                },
                [this],
            );
            this._pushSkill(skills, data.skills);
            this._appendAttr(append_attr, data.attrs);
        }
        var temps = {};
        var skills2 = this.skills();
        for (var key in skills2) {
            var val = skills2[key];
            if (!val.hasOwnProperty('temp')) continue;
            var v_1 = val.temp;
            if (0 == v_1) continue;
            temps[key] = v_1;
        }
        var skill_final = {};
        var skill_index_final = [];
        if (skills.hasOwnProperty('index')) {
            var index = skills['index'];
            skill_index_final = index;
            try {
                for (
                    var index_1 = __values(index), index_1_1 = index_1.next();
                    !index_1_1.done;
                    index_1_1 = index_1.next()
                ) {
                    var idx = index_1_1.value;
                    var key = String(idx);
                    var ary = skills[key];
                    var len = ary.length;
                    for (var i = 0; i < len; i++) {
                        if (i < 1) continue;
                        var vv = ary[i];
                        if (!vv.hasOwnProperty('inc')) continue;
                        delete vv.inc;
                        var last_vv = ary[i - 1];
                        if (!last_vv.hasOwnProperty('v')) continue;
                        vv.v += ary[i - 1].v;
                    }
                    var vv7 = ary[len - 1];
                    var vv8 = Model.instance().skillData(idx);
                    var info = {};
                    for (var key_3 in vv8) info[key_3] = vv8[key_3];
                    for (var key_4 in vv7) info[key_4] = vv7[key_4];
                    Model.instance().skillIntroProcess(info);
                    skill_final[key] = info;
                }
            } catch (e_1_1) {
                e_1 = {
                    error: e_1_1,
                };
            } finally {
                try {
                    index_1_1 && !index_1_1.done && (_a = index_1.return) && _a.call(index_1);
                } finally {
                    if (e_1) throw e_1.error;
                }
            }
        }
        skill_final['index'] = skill_index_final;
        this._skills = skill_final;
        var base_attr = {};
        var smft = this.skill(Config.SKILL_TYPE.SMFT);
        var vs;
        if (smft) {
            var v_2 = this.lv() * smft.v;
            vs = [v_2, v_2, v_2, v_2, v_2];
        } else
            vs = [
                this._upgrade_attr[String(Config.UNIT_ATTR_NAME.ATT)],
                this._upgrade_attr[String(Config.UNIT_ATTR_NAME.DEF)],
                this._upgrade_attr[String(Config.UNIT_ATTR_NAME.SPR)],
                this._upgrade_attr[String(Config.UNIT_ATTR_NAME.CRI)],
                this._upgrade_attr[String(Config.UNIT_ATTR_NAME.MOR)],
            ];
        base_attr[String(Config.UNIT_ATTR_NAME.ATT)] = this.wl() + vs[0];
        base_attr[String(Config.UNIT_ATTR_NAME.DEF)] = this.ts() + vs[1];
        base_attr[String(Config.UNIT_ATTR_NAME.SPR)] = this.zl() + vs[2];
        base_attr[String(Config.UNIT_ATTR_NAME.CRI)] = this.mj() + vs[3];
        base_attr[String(Config.UNIT_ATTR_NAME.MOR)] = this.yq() + vs[4];
        base_attr[String(Config.UNIT_ATTR_NAME.HP)] =
            Model.instance().unitData(this._id, Config.UNIT_ATTR_NAME.HP) +
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.HP)];
        base_attr[String(Config.UNIT_ATTR_NAME.MP)] =
            Model.instance().unitData(this._id, Config.UNIT_ATTR_NAME.MP) +
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.MP)];
        base_attr[String(Config.UNIT_ATTR_NAME.MOV)] = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.MOV);
        this._base_attr = base_attr;
        for (var key in temps) {
            if (!skill_final.hasOwnProperty(key)) continue;
            var val = temps[key];
            skill_final[key].temp = val;
        }
        for (var key in append_attr) {
            if (!base_attr.hasOwnProperty(key)) continue;
            base_attr[key] += append_attr[key];
        }
        var v = this.skill(Config.SKILL_TYPE.XIDE);
        if (v) {
            var set = new Set();
            try {
                for (var _e = __values(this._src_magics), _f = _e.next(); !_f.done; _f = _e.next()) {
                    var s = _f.value;
                    set.add(s);
                }
            } catch (e_2_1) {
                e_2 = {
                    error: e_2_1,
                };
            } finally {
                try {
                    _f && !_f.done && (_b = _e.return) && _b.call(_e);
                } finally {
                    if (e_2) throw e_2.error;
                }
            }
            var magics = v.magics;
            try {
                for (
                    var magics_1 = __values(magics), magics_1_1 = magics_1.next();
                    !magics_1_1.done;
                    magics_1_1 = magics_1.next()
                ) {
                    var v1 = magics_1_1.value;
                    set.add(v1);
                }
            } catch (e_3_1) {
                e_3 = {
                    error: e_3_1,
                };
            } finally {
                try {
                    magics_1_1 && !magics_1_1.done && (_c = magics_1.return) && _c.call(magics_1);
                } finally {
                    if (e_3) throw e_3.error;
                }
            }
            var ret = [];
            try {
                for (var set_1 = __values(set), set_1_1 = set_1.next(); !set_1_1.done; set_1_1 = set_1.next()) {
                    var v1 = set_1_1.value;
                    ret.push(v1);
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    set_1_1 && !set_1_1.done && (_d = set_1.return) && _d.call(set_1);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
            ret = ret.sort(function (a, b) {
                return a - b;
            });
            this._magics = ret;
        } else this._magics = this._src_magics;
        v = this.skill(Config.SKILL_TYPE.JQFY);
        v && (v.temp = v.v0);
    }
    arm_att(ARM_ATTR_NAME) {
        this._tx(ARM_ATTR_NAME.DEF);
    }
    skills() {
        return this._skills;
    }
    id() {
        return this._id;
    }
    countDefEquip(type2) {
        var equip;
        var lv2 = this.lv();
        var lv = Unit.countEquipLevel(lv2);
        do {
            var phase = Unit.countEquipPhase(lv2);
            equip = this.data(
                type2 == Config.ITEM_CATEGORY.WEAPONS
                    ? Config.UNIT_ATTR_NAME.DEF_WEAPON
                    : Config.UNIT_ATTR_NAME.DEF_ARMOR,
            );
            var type = void 0;
            if (equip < 0)
                type = Model.instance().armData(
                    this.arm(),
                    type2 == Config.ITEM_CATEGORY.WEAPONS
                        ? Config.ARM_ATTR_NAME.WEAPON_TYPE
                        : Config.ARM_ATTR_NAME.ARMOR_TYPE,
                );
            else {
                var phase_1 = Model.instance().itemData(equip, Config.ITEM_ATTR_NAME.PHASE);
                if (void 0 == phase_1) break;
                type = Model.instance().itemData(equip, Config.ITEM_ATTR_NAME.TYPE);
            }
            if (void 0 == type) break;
            equip = Model.instance().findFirstIdByType(type, phase);
            if (-1 == equip) break;
            lv -= 3 * phase;
        } while (false);
        var data = {
            id: equip,
            lv: lv,
        };
        return data;
    }
    leave() {
        return this._leave;
    }
    setLeave(b) {
        do {
            if (this._leave == b) break;
            this._leave = b;
            if (b) {
                var is = Model.instance().itemStore();
                for (var i = 0; i < 3; i++) this.equipItem(void 0, i, 1);
            }
        } while (false);
    }
    static createWithId(isMine, id, lv, maxPhase) {
        var e_5, _a;
        void 0 === maxPhase && (maxPhase = 2);
        var unit = new Unit(id);
        unit._mine_flag = isMine;
        var upgrade_attr = {};
        for (var i = Config.UNIT_ATTR_NAME.ATT; i <= Config.UNIT_ATTR_NAME.MP; i++) upgrade_attr[String(i)] = 0;
        unit._upgrade_attr = upgrade_attr;
        unit._equips = [void 0, void 0, void 0];
        var arm = unit.data(Config.UNIT_ATTR_NAME.ARM);
        var upgrade = Model.instance().armData(arm, Config.ARM_ATTR_NAME.CAN_UPGRADE);
        if (upgrade) {
            var min = Model.instance().armData(arm, Config.ARM_ATTR_NAME.ARM_PHASE);
            var group = Model.instance().armData(arm, Config.ARM_ATTR_NAME.ARM_GROUP);
            var phase = Instance.range(Math.floor(lv / Model.PHASE_LV), min, Math.min(maxPhase, group.length - 1));
            arm = group[phase];
        }
        unit._arm = arm;
        unit.setLevel(lv);
        var equips = [];
        equips.push(unit.countDefEquip(Config.ITEM_CATEGORY.WEAPONS));
        equips.push(unit.countDefEquip(Config.ITEM_CATEGORY.ARMOR));
        var assist = unit.data(Config.UNIT_ATTR_NAME.DEF_ASSIST);
        -1 != assist &&
            equips.push({
                id: assist,
                lv: 1,
            });
        var type2 = Config.ITEM_CATEGORY.WEAPONS;
        try {
            for (
                var equips_1 = __values(equips), equips_1_1 = equips_1.next();
                !equips_1_1.done;
                equips_1_1 = equips_1.next()
            ) {
                var equip = equips_1_1.value;
                var item = new Item(equip.id, equip.lv);
                unit.equipItem(item, type2, 1);
                type2++;
            }
        } catch (e_5_1) {
            e_5 = {
                error: e_5_1,
            };
        } finally {
            try {
                equips_1_1 && !equips_1_1.done && (_a = equips_1.return) && _a.call(equips_1);
            } finally {
                if (e_5) throw e_5.error;
            }
        }
        unit.modify(true);
        return unit;
    }
    isMine() {
        return this._mine_flag;
    }
    magicFlag() {
        return this._magicFlag;
    }
    canSiegle() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.SIEGE);
    }
    battle_n() {
        return Model.instance().unitData(this._id, Config.UNIT_ATTR_NAME.BATTLE_N) || 0;
    }
    retreatCount() {
        return Model.instance().unitData(this._id, Config.UNIT_ATTR_NAME.RETREAT_N) || 0;
    }
    incEnter() {
        if (!this._mine_flag) return;
        Model.instance().setUnitData(this._id, Config.UNIT_ATTR_NAME.BATTLE_N, this.battle_n() + 1);
    }
    incRetreat() {
        if (!this._mine_flag) return;
        Model.instance().setUnitData(this._id, Config.UNIT_ATTR_NAME.BATTLE_N, this.retreatCount() + 1);
    }
    magics() {
        return this._magics;
    }
    static countEquipLevel(lv) {
        return Instance.range(Math.floor(lv / 5), 0, 8) + 1;
    }
    static countEquipPhase(lv) {
        return Instance.range(Math.floor(lv / 15), 0, 2);
    }
    setArm(arm) {
        do {
            if (this.arm() == arm) break;
            this._arm = arm;
            this.refMagick(0, this.lv());
            this.modify();
        } while (false);
    }
    arm() {
        return this._arm;
    }
    armCategory() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.ARM_BELONG);
    }
    armPhase() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.ARM_PHASE);
    }
    armName() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.NAME);
    }
    hitarea() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.HITAREA);
    }
    canEquip(item) {
        var ret = -1;
        do {
            if (!item.armCanEquip(this.arm())) break;
            var unitLv = Math.floor(this.lv() / 5);
            ret = item.canEquipLv();
            if (unitLv < ret) break;
            ret = 0;
        } while (false);
        return ret;
    }
    skill(idx) {
        return this._skills[String(idx)];
    }
    equip(idx) {
        return this._equips[idx];
    }
    clsSkillTemp() {
        var skills = this.skills();
        for (var key in skills) {
            var sk = skills[key];
            delete sk.temp;
        }
    }
    data(attr) {
        return Model.instance().unitData(this._id, attr);
    }
    _appendAttr(attrs, attr) {
        var e_6, _a;
        if (!attr) return;
        try {
            for (var attr_1 = __values(attr), attr_1_1 = attr_1.next(); !attr_1_1.done; attr_1_1 = attr_1.next()) {
                var v = attr_1_1.value;
                var replace = false;
                v.hasOwnProperty('replace') && (replace = v.replace);
                var key = String(v.i);
                if (replace) {
                    attrs[key] = v.v;
                    continue;
                }
                attrs.hasOwnProperty(key) || (attrs[key] = 0);
                attrs[key] += v.v;
            }
        } catch (e_6_1) {
            e_6 = {
                error: e_6_1,
            };
        } finally {
            try {
                attr_1_1 && !attr_1_1.done && (_a = attr_1.return) && _a.call(attr_1);
            } finally {
                if (e_6) throw e_6.error;
            }
        }
    }
    _pushSkill(skills, skill) {
        var e_7, _a;
        if (!skill) return;
        skills.hasOwnProperty('index') || (skills.index = []);
        var index = skills['index'];
        try {
            for (
                var skill_1 = __values(skill), skill_1_1 = skill_1.next();
                !skill_1_1.done;
                skill_1_1 = skill_1.next()
            ) {
                var v = skill_1_1.value;
                var key = String(v.i);
                if (!skills.hasOwnProperty(key)) {
                    skills[key] = [];
                    index.push(v.i);
                }
                skills[key].push(v);
            }
        } catch (e_7_1) {
            e_7 = {
                error: e_7_1,
            };
        } finally {
            try {
                skill_1_1 && !skill_1_1.done && (_a = skill_1.return) && _a.call(skill_1);
            } finally {
                if (e_7) throw e_7.error;
            }
        }
    }
    hex2int(hex) {
        var len = hex.length,
            a = new Array(len),
            code;
        for (var i = 0; i < len; i++) {
            code = hex.charCodeAt(i);
            48 <= code && code < 58 ? (code -= 48) : (code = (223 & code) - 65 + 10);
            a[i] = code;
        }
        return a.reduce(function (acc, c) {
            acc = 16 * acc + c;
            return acc;
        }, 0);
    }
    armType() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.ARM_TYPE);
    }
    isRemoteArm() {
        return Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.REMOTE_ARM);
    }
    equipItem(item, category, flag) {
        void 0 === flag && (flag = 0);
        var oldItem;
        do {
            item && (category = item.category());
            oldItem = this._equips[category];
            this._equips[category] = item;
            this._mine_flag && oldItem && 1 & flag && Model.instance().itemStore().push(oldItem);
        } while (false);
        this.modify(0 != (2 & flag));
        return oldItem;
    }
    canAddExp() {
        return this.lv() < Model.UNIT_MAX_LEVEL;
    }
    addExp(exp) {
        var ret = false;
        do {
            if (!this.canAddExp()) break;
            var EXP_LIMIT = Model.EXP_LIMIT;
            var exp2 = Math.min(this.exp() + exp, EXP_LIMIT);
            this.setExp(exp2);
            if (exp2 < EXP_LIMIT) break;
            ret = this.setLevel(this.lv() + 1);
            if (!ret) break;
            if (this._lv >= Model.UNIT_MAX_LEVEL) break;
            this.setExp(0);
            break;
        } while (false);
        return ret;
    }
    setExp(exp) {
        if ('number' != typeof exp) {
            var kk = void 0;
            kk();
        }
        this._exp = exp;
    }
    equipAddExp(idx, exp) {
        var ret = 0;
        do {
            if (exp < 1) break;
            var item = this.equip(idx);
            if (!item) break;
            var itemLv = item.canEquipLv();
            var unitLv = Math.floor(this.lv() / 5);
            if (unitLv <= itemLv) {
                Manager.default.getInstance().dispatchEvent('DONT_ADD_EQUIP_EXP', {
                    type: idx,
                    unit: this,
                    lv: 5 * (itemLv + 1),
                });
                break;
            }
            ret = exp;
            if (item._addExp(exp)) {
                ret = -1;
                this.modify(true);
            }
        } while (false);
        return ret;
    }
    equipSetLevel(idx, lv) {
        do {
            var item = this.equip(idx);
            if (!item) break;
            item.setLevel(lv) && this.modify();
        } while (false);
    }
    addLv(lv) {
        this.setLevel(this.lv() + lv);
    }
    setLevel(lv) {
        var ret = false;
        do {
            lv = Instance.range(lv, 1, Model.UNIT_MAX_LEVEL);
            var oldLv = this.lv();
            var offset = lv - oldLv;
            if (0 == offset) break;
            this._lv = lv;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.ATT)] += this._tx(Config.ARM_ATTR_NAME.ATT) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.DEF)] += this._tx(Config.ARM_ATTR_NAME.DEF) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.SPR)] += this._tx(Config.ARM_ATTR_NAME.SPR) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.CRI)] += this._tx(Config.ARM_ATTR_NAME.CRI) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.MOR)] += this._tx(Config.ARM_ATTR_NAME.MOR) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.HP)] +=
                Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.HP) * offset;
            this._upgrade_attr[String(Config.UNIT_ATTR_NAME.MP)] +=
                Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.MP) * offset;
            this.refMagick(oldLv, lv);
            this.modify();
            ret = true;
        } while (false);
        return ret;
    }
    refMagick(oldLv, nowLv) {
        var e_8, _a, e_9, _b, e_10, _c;
        do {
            var hash = new Set();
            if (0 == oldLv) {
                this._src_magics = [];
                this._magicFlag = 0;
            } else
                try {
                    for (
                        var _d = ((e_8 = void 0), __values(this._src_magics)), _e = _d.next();
                        !_e.done;
                        _e = _d.next()
                    ) {
                        var v = _e.value;
                        hash.add(v);
                    }
                } catch (e_8_1) {
                    e_8 = {
                        error: e_8_1,
                    };
                } finally {
                    try {
                        _e && !_e.done && (_a = _d.return) && _a.call(_d);
                    } finally {
                        if (e_8) throw e_8.error;
                    }
                }
            var ids = new Set();
            var ary = Model.instance().learnMagick(this.arm(), oldLv, nowLv);
            try {
                for (
                    var ary_1 = ((e_9 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                    !ary_1_1.done;
                    ary_1_1 = ary_1.next()
                ) {
                    var v = ary_1_1.value;
                    if (hash.has(v)) continue;
                    this._src_magics.push(v);
                    hash.add(v);
                    ids.add(v);
                }
            } catch (e_9_1) {
                e_9 = {
                    error: e_9_1,
                };
            } finally {
                try {
                    ary_1_1 && !ary_1_1.done && (_b = ary_1.return) && _b.call(ary_1);
                } finally {
                    if (e_9) throw e_9.error;
                }
            }
            if (ids.size < 1) break;
            if (3 == this._magicFlag) break;
            try {
                for (
                    var ids_1 = ((e_10 = void 0), __values(ids)), ids_1_1 = ids_1.next();
                    !ids_1_1.done;
                    ids_1_1 = ids_1.next()
                ) {
                    var magic = ids_1_1.value;
                    var t = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
                    switch (t) {
                        case Config.MAGIC_CLASS.HUO:
                        case Config.MAGIC_CLASS.SHUI:
                        case Config.MAGIC_CLASS.FENG:
                        case Config.MAGIC_CLASS.TU:
                        case Config.MAGIC_CLASS.LEI:
                        case Config.MAGIC_CLASS.YISHANG:
                        case Config.MAGIC_CLASS.GANRAO:
                            this._magicFlag |= Config.MAGIC_FLAG.ATTACK;
                            break;
                        case Config.MAGIC_CLASS.HUIXUE:
                            this._magicFlag |= Config.MAGIC_FLAG.RESUME_HP;
                            break;
                        default:
                            continue;
                    }
                    if (3 == this._magicFlag) break;
                }
            } catch (e_10_1) {
                e_10 = {
                    error: e_10_1,
                };
            } finally {
                try {
                    ids_1_1 && !ids_1_1.done && (_c = ids_1.return) && _c.call(ids_1);
                } finally {
                    if (e_10) throw e_10.error;
                }
            }
        } while (false);
    }
    exp() {
        return this._exp;
    }
    lv() {
        return this._lv;
    }
    att() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.ATT)] + this._attr(Config.UNIT_ATTR_NAME.ATT);
    }
    def1() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.DEF)] + this._attr(Config.UNIT_ATTR_NAME.DEF);
    }
    spr() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.SPR)] + this._attr(Config.UNIT_ATTR_NAME.SPR);
    }
    cri() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.CRI)] + this._attr(Config.UNIT_ATTR_NAME.CRI);
    }
    mor() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.MOR)] + this._attr(Config.UNIT_ATTR_NAME.MOR);
    }
    mov() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.MOV)] + this._attr(Config.UNIT_ATTR_NAME.MOV);
    }
    hp() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.HP)] + this._attr(Config.UNIT_ATTR_NAME.HP);
    }
    mp() {
        return this._base_attr[String(Config.UNIT_ATTR_NAME.MP)] + this._attr(Config.UNIT_ATTR_NAME.MP);
    }
    _attr(idx) {
        var ret = 0;
        do {
            if (!this._add_attr) break;
            var key = String(Config.UNIT_ATTR_NAME.MP);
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
    addAtt(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.ATT, val);
    }
    addDef(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.DEF, val);
    }
    addSpr(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.SPR, val);
    }
    addCri(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.CRI, val);
    }
    addMor(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.MOR, val);
    }
    addHp(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.HP, val);
    }
    addMp(val) {
        this._addAttr(Config.UNIT_ATTR_NAME.MP, val);
    }
    wl() {
        return this.data(Config.UNIT_ATTR_NAME.WL);
    }
    ts() {
        return this.data(Config.UNIT_ATTR_NAME.TS);
    }
    zl() {
        return this.data(Config.UNIT_ATTR_NAME.ZL);
    }
    yq() {
        return this.data(Config.UNIT_ATTR_NAME.YQ);
    }
    mj() {
        return this.data(Config.UNIT_ATTR_NAME.MJ);
    }
    static unitName(unit_id, final) {
        void 0 === final && (final = true);
        var name;
        do {
            name = Model.instance().unitData(unit_id, Config.UNIT_ATTR_NAME.NAME);
            if (final) {
                var idx = name.search(/\d/);
                -1 != idx && (name = name.substring(0, idx));
            }
        } while (false);
        return name;
    }
    name(final) {
        void 0 === final && (final = true);
        var name;
        do {
            if (final && this._name) {
                name = this._name;
                break;
            }
            name = Unit.unitName(this._id, final);
            final && (this._name = name);
        } while (false);
        return name;
    }
    isFamous() {
        return Model.instance().isFamous(this.id());
    }
    _tx(attr) {
        var unit_attr;
        switch (attr) {
            case Config.ARM_ATTR_NAME.ATT:
                unit_attr = this.skill(Config.SKILL_TYPE.JIANXIONG)
                    ? Config.UNIT_ATTR_NAME.ZL
                    : Config.UNIT_ATTR_NAME.WL;
                break;
            case Config.ARM_ATTR_NAME.DEF:
                unit_attr = Config.UNIT_ATTR_NAME.TS;
                break;
            case Config.ARM_ATTR_NAME.SPR:
                unit_attr = Config.UNIT_ATTR_NAME.ZL;
                break;
            case Config.ARM_ATTR_NAME.CRI:
                unit_attr = Config.UNIT_ATTR_NAME.MJ;
                break;
            case Config.ARM_ATTR_NAME.MOR:
                unit_attr = Config.UNIT_ATTR_NAME.YQ;
        }
        unit_attr = this.data(unit_attr);
        var x = Instance.range(Math.floor(unit_attr / 10) - 3, 1, 8);
        var y = Instance.range(Model.instance().armData(this.arm(), attr), 1, 8);
        return 2 + Math.floor((x - 1) / 2) + Math.floor(y / 2);
    }
    skillIntro() {
        var e_11, _a;
        var ret = '';
        var skills = this.skills();
        var index = skills['index'];
        try {
            for (
                var index_2 = __values(index), index_2_1 = index_2.next();
                !index_2_1.done;
                index_2_1 = index_2.next()
            ) {
                var sk = index_2_1.value;
                var info = skills[String(sk)];
                var intro = info.intro;
                if (-1 != intro.indexOf('${temp}')) {
                    var temp = 0;
                    info.hasOwnProperty('temp') && (temp = info.temp);
                    intro = intro.replace('${temp}', String(temp));
                }
                ret += '【' + info.name + '】\n※ ' + intro + '\n\n';
            }
        } catch (e_11_1) {
            e_11 = {
                error: e_11_1,
            };
        } finally {
            try {
                index_2_1 && !index_2_1.done && (_a = index_2.return) && _a.call(index_2);
            } finally {
                if (e_11) throw e_11.error;
            }
        }
        return ret;
    }
    skillName() {
        var ret = '无';
        do {
            var tj = this.data(Config.UNIT_ATTR_NAME.SKILL_INTRO);
            if (!tj) break;
            ret = tj;
        } while (false);
        return ret;
    }
    armSkillName() {
        var ret = '无';
        do {
            var info = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.SKILL_INTRO);
            if (!info) break;
            ret = info;
        } while (false);
        return ret;
    }
    getCritTxt() {
        var criMsgs;
        do {
            criMsgs = this.data(Config.UNIT_ATTR_NAME.CRIT_TXT);
            if (criMsgs) break;
            criMsgs = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.CRIT_MSG);
        } while (false);
        return '&' + this.id() + '\n' + criMsgs[Tool.random(0, criMsgs.length - 1)];
    }
    retireMessage() {
        return this.data(Config.UNIT_ATTR_NAME.RETREAT_TXT);
    }
    canUpgreadArm() {
        var e_12, _a;
        var ret = 0;
        do {
            var arm = this.arm();
            var upgrade = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.CAN_UPGRADE);
            if (!upgrade) break;
            var group = Model.instance().armData(this.arm(), Config.ARM_ATTR_NAME.ARM_GROUP);
            var phase = 0;
            var find = false;
            try {
                for (
                    var group_1 = ((e_12 = void 0), __values(group)), group_1_1 = group_1.next();
                    !group_1_1.done;
                    group_1_1 = group_1.next()
                ) {
                    var arm1 = group_1_1.value;
                    if (arm == arm1) {
                        find = true;
                        break;
                    }
                    phase++;
                }
            } catch (e_12_1) {
                e_12 = {
                    error: e_12_1,
                };
            } finally {
                try {
                    group_1_1 && !group_1_1.done && (_a = group_1.return) && _a.call(group_1);
                } finally {
                    if (e_12) throw e_12.error;
                }
            }
            phase++;
            if (!find || phase >= group.length) break;
            var lv2 = phase * Model.PHASE_LV;
            if (this.lv() < lv2) {
                ret = -lv2;
                break;
            }
            ret = (phase << 8) | group[phase];
        } while (false);
        return ret;
    }
}
export default Unit;
