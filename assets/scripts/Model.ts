import * as Manager from './Manager';
import * as Config from './Config';
import ItemStore from './ItemStore';
import Tool from './Tool';
import Unit from './Unit';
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
enum DATA_INDEX {
    unit = 0,
    ITEM = 1,
    SHOP = 2,
    ARM = 3,
    TERRAIN = 4,
    MAGIC = 5,
}
class Model {
    constructor() {
        this._units = [];
        this._itemStore = new ItemStore();
        this._eventName = '';
        this._stageName = '';
        this._game = {
            money: 0,
            stage: 0,
            ambition: 50,
            level: 0,
        };
        this.vars = {};
        this.gvars = {};
        this._unitData = {};
        this._exData = Manager.getManager().getExData();
        var config = this._exData.config;
        for (var key in config) Model[key] = config[key];
    }
    unit(idx) {
        var e_1, _a;
        var ret = void 0;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (unit.id() == idx) {
                    ret = unit;
                    break;
                }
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
        return ret;
    }
    save(data) {
        var e_2, _a;
        data.eventName = this._eventName;
        data.stageName = this._stageName;
        data.game = this._game;
        var units = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                var unit1 = {};
                unit.save(unit1);
                units.push(unit1);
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
        data.units = units;
        data.vars = this.vars;
        data.exVars = this.gvars;
        data.hallTempData = this._hallTempData;
        data.unitData = this._unitData;
        var bag = [];
        this._itemStore.save(bag);
        data.itemStore = bag;
    }
    loadGame(data) {
        var e_3, _a;
        this._eventName = data.eventName;
        this._stageName = data.stageName;
        this._game = data.game;
        this.vars = data.vars;
        this.gvars = data.exVars;
        this._hallTempData = data.hallTempData;
        this._unitData = data.unitData;
        this._itemStore = ItemStore.createWithData(data.itemStore);
        var units = data.units;
        try {
            for (
                var units_1 = __values(units), units_1_1 = units_1.next();
                !units_1_1.done;
                units_1_1 = units_1.next()
            ) {
                var unit = units_1_1.value;
                this._units.push(Unit.createWithData(unit));
            }
        } catch (e_3_1) {
            e_3 = {
                error: e_3_1,
            };
        } finally {
            try {
                units_1_1 && !units_1_1.done && (_a = units_1.return) && _a.call(units_1);
            } finally {
                if (e_3) throw e_3.error;
            }
        }
    }
    static instance() {
        this._instance || (this._instance = new Model());
        return this._instance;
    }
    static destoryInstance() {
        this._instance = void 0;
    }
    addMoney(money) {
        this._game.money += money;
        Manager.default.getInstance().dispatchEvent('MONEY_CHANGE', this._game.money);
    }
    eventName() {
        return this._eventName;
    }
    setEventName(name) {
        this._eventName = name;
    }
    stageName() {
        return this._stageName;
    }
    setStageName(name) {
        this._stageName = name;
        Manager.default.getInstance().dispatchEvent('STAGE_NAME_CHANGE');
    }
    ambition() {
        return this._game.ambition;
    }
    setAmbition(a) {
        this._game.ambition = a;
    }
    battleName() {
        return this._exData.stages[this.stage()].name;
    }
    lv() {
        return this._game.level;
    }
    setLv(lv) {
        this._game.level = lv;
    }
    getGVars(idx) {
        var key = String(idx);
        if (this.gvars.hasOwnProperty(key)) return this.gvars[key];
        return 0;
    }
    money() {
        return this._game.money;
    }
    stageSrc() {
        return this._game.stage;
    }
    stage() {
        return Math.floor(this.stageSrc() / 2);
    }
    nextStage() {
        this._game.stage++;
    }
    setStage(idx) {
        this._game.stage = idx;
    }
    setBattleUnits(units) {
        this._battleunits = units;
    }
    getBattleUnits() {
        var e_4, _a;
        var unit;
        do {
            if (this._battleunits) {
                unit = this._battleunits;
                break;
            }
            unit = [];
            try {
                for (var _b = ((e_4 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var r = _c.value;
                    if (r.leave()) continue;
                    unit.push(r);
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
        } while (false);
        return unit;
    }
    units() {
        var e_5, _a;
        var ary = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (unit.leave()) continue;
                ary.push(unit);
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
        return ary;
    }
    itemStore() {
        return this._itemStore;
    }
    characterInfoById(id) {}
    isFamous(id) {
        var vs = Model.SOLDIERS;
        var ret = !(id >= vs[0] && id <= vs[1]);
        return ret;
    }
    getMineunitById(id) {
        var e_6, _a;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var r = _c.value;
                if (r.id() == id) return r;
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
    }
    unitJoin(id, lvOffset) {
        var e_7, _a;
        void 0 === lvOffset && (lvOffset = 0);
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit_1 = _c.value;
                if (unit_1.id() == id) {
                    unit_1.leave() && unit_1.setLeave(false);
                    return;
                }
            }
        } catch (e_7_1) {
            e_7 = {
                error: e_7_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_7) throw e_7.error;
            }
        }
        lvOffset += Model.instance().averageLv();
        var unit = Unit.createWithId(true, id, lvOffset);
        this._units.push(unit);
    }
    itemData(item_id, attr) {
        var ret;
        do {
            var data = this._exData['item']['data'][item_id];
            var key = String(attr);
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
            data = this._exData['item']['ex_data'][data[String(Config.ITEM_ATTR_NAME.TYPE)]];
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
            data = this._exData['item']['def'];
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
        } while (false);
        return ret;
    }
    unitAttrName(attr) {
        return this._exData['unit']['attr_names'][attr];
    }
    armData(arm_id, attr) {
        var ret;
        do {
            var arm_data = this._exData['arm'];
            var data = arm_data['data'][arm_id];
            var key = String(attr);
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
            data = arm_data['ex_data'][data[String(Config.ARM_ATTR_NAME.ARM_BELONG)]];
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
            data = arm_data['def'];
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
        } while (false);
        return ret;
    }
    unitData(unit_id, attr) {
        var ret;
        var attr_key = String(attr);
        var data = this._unitData;
        while (true) {
            var unit_id_key = String(unit_id);
            var unitData = void 0;
            if (data.hasOwnProperty(unit_id_key)) {
                unitData = data[unit_id_key];
                if (unitData.hasOwnProperty(attr_key)) {
                    ret = unitData[attr_key];
                    break;
                }
            }
            unitData = this._exData.unit.data[unit_id];
            if (unitData.hasOwnProperty(attr_key)) {
                ret = unitData[attr_key];
                break;
            }
            var ref_key = String(Config.UNIT_ATTR_NAME.REF);
            if (unitData.hasOwnProperty(ref_key)) {
                unit_id = unitData[ref_key];
                continue;
            }
            break;
        }
        return ret;
    }
    skillConflict(idx) {
        return this._exData.skill.conflict[String(idx)];
    }
    findFirstIdByType(type, phase) {
        var ret = -1;
        do {
            var ary = this._exData['item']['ex_data'];
            var data = ary[type];
            var upgrade = data[String(Config.ITEM_ATTR_NAME.UPGRADE_PHASE)];
            phase = Math.min(phase, upgrade.length - 1);
            ret = upgrade[phase];
        } while (false);
        return ret;
    }
    magicData(magic_id, attr) {
        var ret;
        do {
            var data = this._exData.magic.data[magic_id];
            var key = String(attr);
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
            var data2 = this._exData.magic.def;
            if (data2.hasOwnProperty(key)) {
                ret = data2[key];
                break;
            }
            var key2 = String(Config.MAGIC_ATTR_NAME.BELONG_CLASS);
            if (!data.hasOwnProperty(key2)) break;
            data = this._exData.magic.ex_data[data[key2]];
            if (data.hasOwnProperty(key)) {
                ret = data[key];
                break;
            }
        } while (false);
        return ret;
    }
    magicClassData(class2, attr) {
        var ret;
        var data = this._exData.magic.ex_data[class2];
        var key = String(attr);
        data.hasOwnProperty(key) && (ret = data[key]);
        return ret;
    }
    allArmExData() {
        return this._exData.arm.ex_data;
    }
    allArmData() {
        return this._exData.arm.data;
    }
    allItemData() {
        return this._exData.item.data;
    }
    allItemExData() {
        return this._exData.item.ex_data;
    }
    Terrain() {
        return this._exData.terrain[DATA_INDEX.TERRAIN];
    }
    learnMagick(armId, oldLv, nowLv) {
        var e_8, _a, e_9, _b;
        var arr = new Set();
        do {
            var magics = this._exData.magic.data;
            var idx = 0;
            var upgrade_key = String(Config.MAGIC_ATTR_NAME.LEARN_LEVEL);
            try {
                for (
                    var magics_1 = ((e_8 = void 0), __values(magics)), magics_1_1 = magics_1.next();
                    !magics_1_1.done;
                    magics_1_1 = magics_1.next()
                ) {
                    var magic = magics_1_1.value;
                    if (magic.hasOwnProperty(upgrade_key)) {
                        var ary = magic[upgrade_key];
                        try {
                            for (
                                var ary_1 = ((e_9 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                                !ary_1_1.done;
                                ary_1_1 = ary_1.next()
                            ) {
                                var info = ary_1_1.value;
                                if (info[0] != armId) continue;
                                var lv = info[1];
                                if (lv <= oldLv) continue;
                                if (lv > nowLv) continue;
                                arr.add(idx);
                                break;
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
                    }
                    idx++;
                }
            } catch (e_8_1) {
                e_8 = {
                    error: e_8_1,
                };
            } finally {
                try {
                    magics_1_1 && !magics_1_1.done && (_a = magics_1.return) && _a.call(magics_1);
                } finally {
                    if (e_8) throw e_8.error;
                }
            }
        } while (false);
        return arr;
    }
    averageLv() {
        var e_10, _a;
        var lv = 1;
        do {
            var units = this.units();
            if (units.length < 1) break;
            var lvs = [];
            try {
                for (
                    var units_2 = ((e_10 = void 0), __values(units)), units_2_1 = units_2.next();
                    !units_2_1.done;
                    units_2_1 = units_2.next()
                ) {
                    var r = units_2_1.value;
                    lvs.push(r.lv());
                }
            } catch (e_10_1) {
                e_10 = {
                    error: e_10_1,
                };
            } finally {
                try {
                    units_2_1 && !units_2_1.done && (_a = units_2.return) && _a.call(units_2);
                } finally {
                    if (e_10) throw e_10.error;
                }
            }
            lvs.sort(function (a, b) {
                return b - a;
            });
            var total = 0;
            for (var i = 0; i < Model.AVAGER_UNIT_N; i++) total += lvs[i];
            lv = Math.floor(total / Model.AVAGER_UNIT_N);
        } while (false);
        return lv;
    }
    itemTotal(item) {
        var e_11, _a;
        var cn = this._itemStore.countItem1(item.id());
        var cate = item.category();
        var tn = cn;
        if (cate <= Config.ITEM_CATEGORY.AUXILIARY)
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    var item2 = unit.equip(cate);
                    if (!item2) continue;
                    if (item2.id() != item.id()) continue;
                    tn += 1;
                }
            } catch (e_11_1) {
                e_11 = {
                    error: e_11_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_11) throw e_11.error;
                }
            }
        return {
            tn: tn,
            cn: cn,
        };
    }
    items(flag, unit) {
        var e_12, _a, e_13, _b;
        var ret;
        do {
            if (!unit) {
                ret = this._itemStore.allItem(flag);
                break;
            }
            ret = [];
            var items = this._itemStore.allItem(flag);
            try {
                for (
                    var items_1 = ((e_12 = void 0), __values(items)), items_1_1 = items_1.next();
                    !items_1_1.done;
                    items_1_1 = items_1.next()
                ) {
                    var item = items_1_1.value;
                    ret.push({
                        item: item,
                    });
                }
            } catch (e_12_1) {
                e_12 = {
                    error: e_12_1,
                };
            } finally {
                try {
                    items_1_1 && !items_1_1.done && (_a = items_1.return) && _a.call(items_1);
                } finally {
                    if (e_12) throw e_12.error;
                }
            }
            var flag2 =
                Config.ITEM_CATEGORY_FLAG.WEAPONS |
                Config.ITEM_CATEGORY_FLAG.ARMOR |
                Config.ITEM_CATEGORY_FLAG.AUXILIARY;
            if (0 != (flag & flag2))
                try {
                    for (var _c = ((e_13 = void 0), __values(this._units)), _d = _c.next(); !_d.done; _d = _c.next()) {
                        var unit_2 = _d.value;
                        if (flag & Config.ITEM_CATEGORY_FLAG.WEAPONS) {
                            var item = unit_2.equip(0);
                            item &&
                                ret.push({
                                    item: item,
                                    unit: unit_2,
                                });
                            continue;
                        }
                        if (flag & Config.ITEM_CATEGORY_FLAG.ARMOR) {
                            var item = unit_2.equip(1);
                            item &&
                                ret.push({
                                    item: item,
                                    unit: unit_2,
                                });
                            continue;
                        }
                        if (flag & Config.ITEM_CATEGORY_FLAG.AUXILIARY) {
                            var item = unit_2.equip(2);
                            item &&
                                ret.push({
                                    item: item,
                                    unit: unit_2,
                                });
                            continue;
                        }
                    }
                } catch (e_13_1) {
                    e_13 = {
                        error: e_13_1,
                    };
                } finally {
                    try {
                        _d && !_d.done && (_b = _c.return) && _b.call(_c);
                    } finally {
                        if (e_13) throw e_13.error;
                    }
                }
        } while (false);
        return ret;
    }
    getEquipUpgradeId(item_id) {
        var ret = -1;
        do {
            var key = String(item_id);
            var data = this._exData.item.upgradeInfo;
            if (!data.hasOwnProperty(key)) break;
            data = data[key];
            if (!data.hasOwnProperty('next')) break;
            ret = data.next;
        } while (false);
        return ret;
    }
    getMagicIntro(type) {
        return this._exData.skill.intro[type];
    }
    getTerrainName(idx) {
        return this._exData.terrain[idx].name;
    }
    getTerrainInfo(idx) {
        return this._exData.terrain[idx];
    }
    getAttEffAreaName(idx) {
        return this._exData.area.effarea[idx].name;
    }
    magicTerrain(terrain) {
        var ret;
        var data = this._exData.terrain[terrain];
        data && data.hasOwnProperty('magic') && (ret = data.magic);
        return ret;
    }
    terrainResume(idx) {
        var ret = {
            hp: 0,
            mp: 0,
        };
        do {
            var data = this._exData.terrain[idx];
            if (!data) break;
            data.hasOwnProperty('resume_hp') && (ret.hp = data.resume_hp);
            data.hasOwnProperty('resume_mp') && (ret.mp = data.resume_mp);
        } while (false);
        return ret;
    }
    hitarea(idx) {
        return this._exData.area.hitarea[idx];
    }
    hitareaPoints(idx) {
        return this._exData.area.hitarea[idx].data;
    }
    attackRangeName(idx) {
        return this._exData.area.hitarea[idx].name;
    }
    effarea(idx) {
        return this._exData.area.effarea[idx];
    }
    meff(key) {
        return this._exData.meff[key];
    }
    stateExInfoByIdx(idx) {
        return this._exData.unit.states[idx];
    }
    getStageNameByIdx(idx) {
        return this._exData.stages[idx].name;
    }
    stageCount() {
        return this._exData.stages.length;
    }
    fAvatarGroup(unit_id) {
        var ret;
        do {
            var idx = this.unitData(unit_id, Config.UNIT_ATTR_NAME.S_AVATAR);
            if (void 0 == idx) break;
            ret = this._exData.unit.avatarGroup[String(idx)];
        } while (false);
        return ret;
    }
    setUnitData(unit_id, attr, val) {
        do {
            var key = String(unit_id);
            if (void 0 == val) {
                if (!this._unitData.hasOwnProperty(key)) break;
                var data = this._unitData[key];
                delete data[attr];
                Tool.len(data) < 1 && delete this._unitData[key];
            } else {
                this._unitData.hasOwnProperty(key) || (this._unitData[key] = {});
                var data = this._unitData[key];
                data[attr] = val;
            }
            Manager.getManager().dispatchEvent('UNIT_ATTR_CHANGE', {
                id: unit_id,
                attr: attr,
            });
        } while (false);
    }
    filterUnits(flag) {
        var e_14, _a;
        var ids = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (1 & flag && !unit.leave()) continue;
                if (2 & flag && unit.leave()) continue;
                ids.push(unit.id());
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
        return ids;
    }
    getUnitIdByName(name) {
        var e_15, _a;
        var ret = -1;
        do {
            var datas = this._exData.unit.data;
            var id = 0;
            var name_key = String(Config.UNIT_ATTR_NAME.NAME);
            try {
                for (
                    var datas_1 = ((e_15 = void 0), __values(datas)), datas_1_1 = datas_1.next();
                    !datas_1_1.done;
                    datas_1_1 = datas_1.next()
                ) {
                    var r = datas_1_1.value;
                    var name2 = r[name_key];
                    if (name2 == name) {
                        ret = id;
                        break;
                    }
                    id++;
                }
            } catch (e_15_1) {
                e_15 = {
                    error: e_15_1,
                };
            } finally {
                try {
                    datas_1_1 && !datas_1_1.done && (_a = datas_1.return) && _a.call(datas_1);
                } finally {
                    if (e_15) throw e_15.error;
                }
            }
        } while (false);
        return ret;
    }
    getIdByName(name) {
        var id;
        do {
            var ary = this._exData.unit.data;
            for (var i in ary) {
                var r = ary[i];
                if (r.name.endsWith(name)) {
                    id = i;
                    break;
                }
            }
        } while (false);
        return id;
    }
    skillIntro(type) {
        return this._exData.skill.data[type].intro;
    }
    getSkill(type) {
        return this._exData.skill.data[type];
    }
    itemConfig(key) {
        return this._exData.item.config[key];
    }
    magicConfig(key) {
        return this._exData.magic.config[key];
    }
    atkAreaUpgrade(atk_range_index) {
        var ret = atk_range_index;
        do {
            var key = String(atk_range_index);
            var info = this._exData.area.upgrade;
            if (!info.hasOwnProperty(key)) break;
            ret = info[key];
        } while (false);
        return ret;
    }
    weatherConfig(weather) {
        return this._exData['weather'][weather];
    }
    skillIntroProcess(info) {
        var e_16, _a, e_17, _b, e_18, _c, e_19, _d, e_20, _e, e_21, _f;
        var intro = info['intro'];
        do {
            var matchs = intro.match(/\$\{.*?\}/g);
            if (!matchs) break;
            try {
                for (
                    var matchs_1 = ((e_16 = void 0), __values(matchs)), matchs_1_1 = matchs_1.next();
                    !matchs_1_1.done;
                    matchs_1_1 = matchs_1.next()
                ) {
                    var v = matchs_1_1.value;
                    if ('${temp}' == v) continue;
                    var str = v.substring(2, v.length - 1);
                    var value = void 0;
                    switch (str) {
                        case 'unit':
                            value = Unit.unitName(info[str]);
                            break;
                        case 'item':
                            value = Model.instance().itemData(info[str], Config.ITEM_ATTR_NAME.NAME);
                            break;
                        case 'weathers':
                            value = '任意天气';
                            if (info.hasOwnProperty(str)) {
                                var weathers = info[str];
                                if (weathers.length < 1) break;
                                value = '';
                                try {
                                    for (
                                        var weathers_1 = ((e_17 = void 0), __values(weathers)),
                                            weathers_1_1 = weathers_1.next();
                                        !weathers_1_1.done;
                                        weathers_1_1 = weathers_1.next()
                                    ) {
                                        var v_1 = weathers_1_1.value;
                                        value += Model.instance().weatherConfig(v_1).name + '、';
                                    }
                                } catch (e_17_1) {
                                    e_17 = {
                                        error: e_17_1,
                                    };
                                } finally {
                                    try {
                                        weathers_1_1 &&
                                            !weathers_1_1.done &&
                                            (_b = weathers_1.return) &&
                                            _b.call(weathers_1);
                                    } finally {
                                        if (e_17) throw e_17.error;
                                    }
                                }
                                value = value.substring(0, value.length - 1);
                                break;
                            }
                            break;
                        case 'magics':
                            value = '任意法术';
                            if (info.hasOwnProperty(str)) {
                                var magics = info[str];
                                if (magics.length < 1) break;
                                value = '';
                                try {
                                    for (
                                        var magics_2 = ((e_18 = void 0), __values(magics)),
                                            magics_2_1 = magics_2.next();
                                        !magics_2_1.done;
                                        magics_2_1 = magics_2.next()
                                    ) {
                                        var v_2 = magics_2_1.value;
                                        value +=
                                            Model.instance().magicData(v_2, Config.MAGIC_ATTR_NAME.NAME) + '、';
                                    }
                                } catch (e_18_1) {
                                    e_18 = {
                                        error: e_18_1,
                                    };
                                } finally {
                                    try {
                                        magics_2_1 && !magics_2_1.done && (_c = magics_2.return) && _c.call(magics_2);
                                    } finally {
                                        if (e_18) throw e_18.error;
                                    }
                                }
                                value = value.substring(0, value.length - 1);
                                break;
                            }
                            break;
                        case 'terrains':
                            value = '任意地形';
                            if (info.hasOwnProperty('terrains')) {
                                var terrains = info['terrains'];
                                if (terrains.length < 1) break;
                                value = '';
                                try {
                                    for (
                                        var terrains_1 = ((e_19 = void 0), __values(terrains)),
                                            terrains_1_1 = terrains_1.next();
                                        !terrains_1_1.done;
                                        terrains_1_1 = terrains_1.next()
                                    ) {
                                        var id = terrains_1_1.value;
                                        value += Model.instance().getTerrainName(id) + '、';
                                    }
                                } catch (e_19_1) {
                                    e_19 = {
                                        error: e_19_1,
                                    };
                                } finally {
                                    try {
                                        terrains_1_1 &&
                                            !terrains_1_1.done &&
                                            (_d = terrains_1.return) &&
                                            _d.call(terrains_1);
                                    } finally {
                                        if (e_19) throw e_19.error;
                                    }
                                }
                                value = value.substring(0, value.length - 1);
                                break;
                            }
                            break;
                        case 'magics_class':
                            value = '任意法术';
                            if (info.hasOwnProperty(str)) {
                                var magics_class = info[str];
                                if (magics_class.length < 1) break;
                                value = '';
                                try {
                                    for (
                                        var magics_class_1 = ((e_20 = void 0), __values(magics_class)),
                                            magics_class_1_1 = magics_class_1.next();
                                        !magics_class_1_1.done;
                                        magics_class_1_1 = magics_class_1.next()
                                    ) {
                                        var v_3 = magics_class_1_1.value;
                                        value +=
                                            Model.instance().magicClassData(v_3, Config.MAGIC_ATTR_NAME.CLASS_NAME) +
                                            '、';
                                    }
                                } catch (e_20_1) {
                                    e_20 = {
                                        error: e_20_1,
                                    };
                                } finally {
                                    try {
                                        magics_class_1_1 &&
                                            !magics_class_1_1.done &&
                                            (_e = magics_class_1.return) &&
                                            _e.call(magics_class_1);
                                    } finally {
                                        if (e_20) throw e_20.error;
                                    }
                                }
                                value = value.substring(0, value.length - 1);
                                break;
                            }
                            break;
                        case 'hitareas':
                            var hitareas = info[str];
                            value = '';
                            try {
                                for (
                                    var hitareas_1 = ((e_21 = void 0), __values(hitareas)),
                                        hitareas_1_1 = hitareas_1.next();
                                    !hitareas_1_1.done;
                                    hitareas_1_1 = hitareas_1.next()
                                ) {
                                    var v_4 = hitareas_1_1.value;
                                    value += Model.instance().attackRangeName(v_4) + '、';
                                }
                            } catch (e_21_1) {
                                e_21 = {
                                    error: e_21_1,
                                };
                            } finally {
                                try {
                                    hitareas_1_1 &&
                                        !hitareas_1_1.done &&
                                        (_f = hitareas_1.return) &&
                                        _f.call(hitareas_1);
                                } finally {
                                    if (e_21) throw e_21.error;
                                }
                            }
                            value = value.substring(0, value.length - 1);
                            break;
                        default:
                            if (0 == str.indexOf('hitarea')) {
                                value = Model.instance().attackRangeName(info[str]);
                                break;
                            }
                            if (0 == str.indexOf('effarea')) {
                                value = Model.instance().getAttEffAreaName(info[str]);
                                break;
                            }
                            var v_5 = 0;
                            info.hasOwnProperty(str) && (v_5 = info[str]);
                            value = String(v_5);
                    }
                    intro = intro.replace(v, value);
                }
            } catch (e_16_1) {
                e_16 = {
                    error: e_16_1,
                };
            } finally {
                try {
                    matchs_1_1 && !matchs_1_1.done && (_a = matchs_1.return) && _a.call(matchs_1);
                } finally {
                    if (e_16) throw e_16.error;
                }
            }
        } while (false);
        info['intro'] = intro;
    }
    skillData(skill) {
        return this._exData['skill']['data'][skill];
    }
    initLocalVar() {
        for (var i = 0; i < 300; i++) delete this.vars[i];
    }
    static EXP_LIMIT = 100;
    static UNIT_MAX_LEVEL = 50;
    static PHASE_LV = 15;
    static UNIT_BASE_VAL_MAX = 255;
    static PROPERTY_LIMIT = 999;
    static SOLDIERS = [210, 850];
    static AVAGER_UNIT_N = 3;
}
export default Model;
