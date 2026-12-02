import UILayer from './UILayer';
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
class InfoBaseLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._kvs = [];
        this._bars = [];
        this._labs = [];
    }
    _setpos(node) {
        var pos = this.convertToWorldSpaceAR(node);
        var bg = this.seekNodeByName('bg');
        var size = bg.getContentSize();
        var p = cc.v2(pos.x + 48 + size.width / 2, pos.y - size.height / 2 + 48);
        var size1 = this.node.getContentSize();
        var halfw = size1.width / 2;
        var halfh = size1.height / 2;
        var bghalfw = size.width / 2;
        var bghalfh = size.height / 2;
        -p.y + bghalfh > halfh && (p.y += size.height - 96);
        p.x + bghalfw > halfw && (p.x -= size.width + 96);
        p.y = Math.min(p.y, halfh - bghalfh);
        bg.position = cc.v3(p);
    }
    onCreate(data1) {
        this._func = data1.func;
        var data = data1.data;
        var c = data.c;
        this._setpos(c.node());
    }
    _over() {
        var time = 0.3 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.scheduleOnce(() => {
            this.removeFromParent();
            this._func();
        }, time);
    }
    _next() {
        if (this._kvs.length < 1) {
            this._over();
            return;
        }
        this._value = this._kvs.shift();
        this._arys = this._getValues(this._value.dsc, this._value.src);
        this._handle = this._callback.bind(this);
        var time = 0.1 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.schedule(this._handle, time, cc.macro.REPEAT_FOREVER, time);
    }
    _callback() {
        var n = this._arys.shift();
        var v = this._value.idx;
        v < this._bars.length && (this._bars[v].progress = n / this._value.max);
        v < this._labs.length && (this._labs[v].string = String(n));
        if (0 == this._arys.length) {
            this.unschedule(this._handle);
            this._next();
        }
    }
    _getValues(cv, ov) {
        var e_1, _a;
        var ary22 = [];
        var value = Math.abs(ov - cv);
        var n = cv > ov ? 1 : -1;
        var v = Math.max(Math.floor(value / 5), 1);
        var i = 0;
        while (i < 4 && value > 0) {
            var v2 = v * n;
            ary22.unshift(v2);
            value -= v;
            i++;
        }
        value > 0 && ary22.unshift(value * n);
        var arys = [];
        try {
            for (
                var ary22_1 = __values(ary22), ary22_1_1 = ary22_1.next();
                !ary22_1_1.done;
                ary22_1_1 = ary22_1.next()
            ) {
                var v_1 = ary22_1_1.value;
                ov += v_1;
                arys.push(ov);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                ary22_1_1 && !ary22_1_1.done && (_a = ary22_1.return) && _a.call(ary22_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        return arys;
    }
}
export default InfoBaseLayer;
