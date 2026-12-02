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
class OtherUnitInfoLayer extends InfoBaseLayer {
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
        var hp = c.hp_cur();
        data.hasOwnProperty('hp') && (hp = data.hp);
        var mp = c.mp_cur();
        data.hasOwnProperty('mp') && (mp = data.mp);
        var keys = ['hp_add', 'mp_add'];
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
        ];
        for (var i_1 = 0; i_1 < 2; i_1++) {
            var v = vs[i_1];
            var pro = this.seekCompByName(cc.ProgressBar, 'p' + i_1, bg);
            this._bars.push(pro);
            pro.progress = v[0] / v[1];
            var lab = this.seekCompByName(cc.Label, 'label0', pro.node);
            lab.string = String(v[0]);
            this._labs.push(lab);
            lab = this.seekCompByName(cc.Label, 'label1', pro.node);
            lab.string = String(v[1]);
        }
        this._next();
    }
}
export default OtherUnitInfoLayer;
