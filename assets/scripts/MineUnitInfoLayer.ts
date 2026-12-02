import * as Config from './Config';
import Model from './Model';
import InfoBaseLayer from './InfoBaseLayer';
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
class MineUnitInfoLayer extends InfoBaseLayer {
    constructor() {
        super(...arguments);
    }
    onCreate(data1) {
        var e_1, _a, e_2, _b;
        super.onCreate(data1);
        var data = data1.data;
        var c = data.c;
        var unit = c.unit();
        var vals = [unit.name(), unit.lv(), unit.armName()];
        var bg = this.seekNodeByName('bg');
        var i = 0;
        try {
            for (var vals_1 = __values(vals), vals_1_1 = vals_1.next(); !vals_1_1.done; vals_1_1 = vals_1.next()) {
                var v = vals_1_1.value;
                var lab = this.seekCompByName(cc.Label, 'label' + i, bg);
                lab.string = String(v);
                i++;
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                vals_1_1 && !vals_1_1.done && (_a = vals_1.return) && _a.call(vals_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        var EXP_LIMIT = Model.EXP_LIMIT;
        var wq_exp = 0;
        var wq = c.unit().equip(Config.ITEM_CATEGORY.WEAPONS);
        wq && (wq_exp = wq.exp());
        data.hasOwnProperty('wq_exp') && (wq_exp = data.wq_exp);
        var hj_exp = 0;
        var hj = c.unit().equip(Config.ITEM_CATEGORY.ARMOR);
        hj && (hj_exp = hj.exp());
        data.hasOwnProperty('hj_exp') && (hj_exp = data.hj_exp);
        var fz = c.unit().equip(Config.ITEM_CATEGORY.AUXILIARY);
        var fz_exp = fz ? fz.exp() : 0;
        data.hasOwnProperty('fz_exp') && (fz_exp = data.fz_exp);
        var exp = unit.exp();
        data.hasOwnProperty('exp') && (exp = data.exp);
        var hp = c.hp_cur();
        data.hasOwnProperty('hp') && (hp = data.hp);
        var mp = c.mp_cur();
        data.hasOwnProperty('mp') && (mp = data.mp);
        var keys = ['hp_add', 'mp_add', 'exp_add', 'wq_exp_add', 'hj_exp_add', 'fz_exp_add'];
        try {
            for (var keys_1 = __values(keys), keys_1_1 = keys_1.next(); !keys_1_1.done; keys_1_1 = keys_1.next()) {
                var key = keys_1_1.value;
                if (!data.hasOwnProperty(key)) continue;
                switch (key) {
                    case 'hp_add':
                        this._kvs.push({
                            idx: 0,
                            src: hp,
                            dsc: hp + data.hp_add,
                            max: c.hp(),
                        });
                        break;
                    case 'mp_add':
                        this._kvs.push({
                            idx: 1,
                            src: mp,
                            dsc: mp + data.mp_add,
                            max: c.mp(),
                        });
                        break;
                    case 'exp_add':
                        this._kvs.push({
                            idx: 2,
                            src: exp,
                            dsc: exp + data.exp_add,
                            max: EXP_LIMIT,
                        });
                        break;
                    case 'wq_exp_add':
                        this._kvs.push({
                            idx: 3,
                            src: wq_exp,
                            dsc: wq_exp + data.wq_exp_add,
                            max: EXP_LIMIT,
                        });
                        break;
                    case 'hj_exp_add':
                        this._kvs.push({
                            idx: 4,
                            src: hj_exp,
                            dsc: hj_exp + data.hj_exp_add,
                            max: EXP_LIMIT,
                        });
                        break;
                    case 'fz_exp_add':
                        this._kvs.push({
                            idx: 5,
                            src: fz_exp,
                            dsc: fz_exp + data.fz_exp_add,
                            max: EXP_LIMIT,
                        });
                }
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                keys_1_1 && !keys_1_1.done && (_b = keys_1.return) && _b.call(keys_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        var vs = [
            [hp, c.hp()],
            [mp, c.mp()],
            [exp, EXP_LIMIT],
            [wq_exp, EXP_LIMIT],
            [hj_exp, EXP_LIMIT],
            [fz_exp, EXP_LIMIT],
        ];
        var n = vs.length;
        for (var i_1 = 0; i_1 < n; i_1++) {
            var v = vs[i_1];
            var lab = void 0;
            if (i_1 < 3) {
                var pro = this.seekCompByName(cc.ProgressBar, 'p' + i_1, bg);
                this._bars.push(pro);
                pro.progress = v[0] / v[1];
                lab = this.seekCompByName(cc.Label, 'label0', pro.node);
                this.seekCompByName(cc.Label, 'label1', pro.node).string = String(v[1]);
            } else lab = this.seekCompByName(cc.Label, 'label' + i_1, bg);
            var str = void 0;
            if (i_1 >= 3 && v[0] == EXP_LIMIT) {
                str = 'MAX';
                lab.node.color = cc.color(17, 17, 251);
            } else str = String(v[0]);
            lab.string = str;
            this._labs.push(lab);
        }
        this._next();
    }
}
export default MineUnitInfoLayer;
