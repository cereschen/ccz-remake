import * as Manager from './Manager';
import * as Config from './Config';
import Instance from './Instance';
import Model from './Model';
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
class Item {
    constructor(id, lv, count) {
        void 0 === lv && (lv = -1);
        void 0 === count && (count = 1);
        this._id = 0;
        this._count = 0;
        this._lv = 1;
        this._exp = 0;
        this._skills = [];
        do {
            this._id = id;
            this._count = count;
            lv < 1 && (lv = Unit.countEquipLevel(Model.instance().averageLv()));
            this._lv = Instance.range(lv, 1, this.maxLV());
            this._lv == this.maxLV() && (this._exp = Model.EXP_LIMIT);
        } while (false);
        this._update();
    }
    addCount(count) {
        this._count += count;
    }
    count() {
        return this._count;
    }
    save(data) {
        data.push(this._id);
        data.push(this._count);
        data.push(this._lv);
        data.push(this._exp);
    }
    effsound_XuLi() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.XULI_EFFECT);
    }
    static createWithData(data) {
        var item = new Item(data[0], data[2], data[1]);
        item._exp = data[3];
        return item;
    }
    setExp(exp) {
        this._exp = Instance.range(exp, 0, Model.EXP_LIMIT);
    }
    id() {
        return this._id;
    }
    name() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.NAME);
    }
    sellPrice() {
        var ret = -1;
        do {
            var price = this.price();
            if (-1 == price) break;
            ret = Math.floor(0.75 * price) * this._lv;
        } while (false);
        return ret;
    }
    price() {
        var ret = -1;
        do {
            var price = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.PRICE);
            if (void 0 == price) break;
            ret = 100 * price;
        } while (false);
        return ret;
    }
    skills() {
        return this._skills;
    }
    name_skills() {
        var e_1, _a;
        var ret;
        do {
            var skills = this.skills();
            if (!skills || skills.length < 1) break;
            ret = '';
            try {
                for (
                    var skills_1 = ((e_1 = void 0), __values(skills)), skills_1_1 = skills_1.next();
                    !skills_1_1.done;
                    skills_1_1 = skills_1.next()
                ) {
                    var s = skills_1_1.value;
                    ret += '【' + s.name + '】';
                }
            } catch (e_1_1) {
                e_1 = {
                    error: e_1_1,
                };
            } finally {
                try {
                    skills_1_1 && !skills_1_1.done && (_a = skills_1.return) && _a.call(skills_1);
                } finally {
                    if (e_1) throw e_1.error;
                }
            }
        } while (false);
        return ret;
    }
    intro_skills() {
        var e_2, _a;
        var ret;
        do {
            if (!this._skills || this._skills.length < 1) break;
            ret = '';
            try {
                for (var _b = ((e_2 = void 0), __values(this._skills)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var skill = _c.value;
                    ret += '【' + skill.name + '】\n※ ' + skill.intro + '\n';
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
            ret = ret.substring(0, ret.length - 1);
        } while (false);
        return ret;
    }
    icon() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.ICON) + 1;
    }
    equipType() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.TYPE);
    }
    static introAddAttr(attrs) {
        var e_3, _a;
        void 0 === attrs && (attrs = void 0);
        var ret;
        do {
            if (!attrs) break;
            ret = '';
            try {
                for (
                    var attrs_1 = ((e_3 = void 0), __values(attrs)), attrs_1_1 = attrs_1.next();
                    !attrs_1_1.done;
                    attrs_1_1 = attrs_1.next()
                ) {
                    var attr = attrs_1_1.value;
                    ret += Model.instance().unitAttrName(attr.i) + ' +' + attr.v + '\n';
                }
            } catch (e_3_1) {
                e_3 = {
                    error: e_3_1,
                };
            } finally {
                try {
                    attrs_1_1 && !attrs_1_1.done && (_a = attrs_1.return) && _a.call(attrs_1);
                } finally {
                    if (e_3) throw e_3.error;
                }
            }
            ret = ret.substring(0, ret.length - 1);
        } while (false);
        return ret;
    }
    intro_add_attr() {
        return Item.introAddAttr(this._attrs2);
    }
    attrs() {
        return this._attrs2;
    }
    intro_skill() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.SKILL_INTRO) || '无';
    }
    equipTypeName() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.CLASS_NAME);
    }
    category() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.CATEGORY);
    }
    canEquipArmClass() {
        var e_4, _a;
        var ret;
        do {
            if (this.category() > Config.ITEM_CATEGORY.AUXILIARY) break;
            ret = new Set();
            var data = Model.instance().allArmData();
            var flag = new Set();
            var belong_class = String(Config.ARM_ATTR_NAME.ARM_BELONG);
            var arm_id = 0;
            try {
                for (
                    var data_1 = ((e_4 = void 0), __values(data)), data_1_1 = data_1.next();
                    !data_1_1.done;
                    data_1_1 = data_1.next()
                ) {
                    var arm = data_1_1.value;
                    var belong = arm[belong_class];
                    if (!flag.has(belong)) {
                        flag.add(belong);
                        this.armCanEquip(arm_id) && ret.add(belong);
                    }
                    arm_id++;
                }
            } catch (e_4_1) {
                e_4 = {
                    error: e_4_1,
                };
            } finally {
                try {
                    data_1_1 && !data_1_1.done && (_a = data_1.return) && _a.call(data_1);
                } finally {
                    if (e_4) throw e_4.error;
                }
            }
        } while (false);
        return ret;
    }
    armCanEquip(arm_id) {
        var ret = false;
        switch (this.category()) {
            case Config.ITEM_CATEGORY.WEAPONS:
            case Config.ITEM_CATEGORY.ARMOR:
                var equips = Model.instance().armData(arm_id, Config.ARM_ATTR_NAME.CAN_EQUIP);
                if (!equips) break;
                var type = this.equipType();
                ret = -1 != equips.indexOf(type);
                break;
            case Config.ITEM_CATEGORY.AUXILIARY:
                var equip_arm = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.EQUIP_ARM);
                if (equip_arm) {
                    var equip_flag = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.EQUIP_FLAG) || false;
                    var arm_class = Model.instance().armData(arm_id, Config.ARM_ATTR_NAME.ARM_BELONG);
                    ret = -1 != equip_arm.indexOf(arm_class);
                    equip_flag && (ret = !ret);
                    break;
                }
                ret = true;
        }
        return ret;
    }
    exp() {
        return this._exp;
    }
    maxLV() {
        this._max_lv || (this._max_lv = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.MAX_LV));
        return this._max_lv;
    }
    canEquipLv() {
        var phase = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.PHASE);
        void 0 == phase && (phase = 0);
        return 3 * phase + this.lv() - 1;
    }
    canAddExp() {
        return this.lv() < this.maxLV();
    }
    _addExp(exp) {
        var ret = false;
        do {
            if (!this.canAddExp()) break;
            this.setExp(this.exp() + exp);
            if (this.exp() < Model.EXP_LIMIT) break;
            ret = this.setLevel(this.lv() + 1);
            if (!ret) break;
            if (this.lv() >= this.maxLV()) break;
            this.setExp(0);
        } while (false);
        return ret;
    }
    lv() {
        return this._lv;
    }
    setLevel(lv) {
        var ret = false;
        do {
            lv = Instance.range(lv, 1, this.maxLV());
            var curLv = this.lv();
            var offset = lv - curLv;
            if (0 == offset) break;
            this._lv = lv;
            this._update();
            ret = true;
        } while (false);
        return ret;
    }
    _update() {
        var e_5, _a;
        this._skills = void 0;
        this._attrs2 = void 0;
        do {
            var name = Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.FUNCTION);
            if (!name) break;
            var data = Manager.getManager().callPyScript(
                name,
                {
                    model: Model.instance(),
                },
                [this],
            );
            if (data.hasOwnProperty('skills')) {
                var skills = data.skills;
                var skills2 = [];
                try {
                    for (
                        var skills_2 = ((e_5 = void 0), __values(skills)), skills_2_1 = skills_2.next();
                        !skills_2_1.done;
                        skills_2_1 = skills_2.next()
                    ) {
                        var skill = skills_2_1.value;
                        var newSkill = {};
                        var src_skill = Model.instance().getSkill(skill.i);
                        for (var key in src_skill) newSkill[key] = src_skill[key];
                        for (var key in skill) newSkill[key] = skill[key];
                        Model.instance().skillIntroProcess(newSkill);
                        skills2.push(newSkill);
                    }
                } catch (e_5_1) {
                    e_5 = {
                        error: e_5_1,
                    };
                } finally {
                    try {
                        skills_2_1 && !skills_2_1.done && (_a = skills_2.return) && _a.call(skills_2);
                    } finally {
                        if (e_5) throw e_5.error;
                    }
                }
                this._skills = skills2;
            }
            data.hasOwnProperty('attrs') && (this._attrs2 = data.attrs);
        } while (false);
    }
    name_property() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.CLASS_NAME);
    }
    intro() {
        return Model.instance().itemData(this._id, Config.ITEM_ATTR_NAME.INTRO);
    }
    intro_attr_skill() {
        var ret = '';
        var txt = this.intro_add_attr();
        txt && (ret += txt + '\n');
        txt = this.name_skills();
        txt && (ret += txt + '\n');
        var len = ret.length;
        len > 0 && (ret = ret.substring(0, len - 1));
        return ret;
    }
}
export default Item;
