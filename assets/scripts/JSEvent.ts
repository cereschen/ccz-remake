import * as Manager from './Manager';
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
const { ccclass, property } = cc._decorator;
@ccclass
class JSEvent {
    constructor() {
        this.m_events = {};
        this.m_cmds = [];
        this.m_count = 0;
    }
    static getInstance() {
        JSEvent.m_instance || (JSEvent.m_instance = new JSEvent());
        return JSEvent.m_instance;
    }
    static destoryInstance() {
        JSEvent.m_instance = null;
    }
    dispatchEvent(eventName, params, atOnce, del) {
        var e_1, _a;
        void 0 === atOnce && (atOnce = true);
        void 0 === del && (del = false);
        if (atOnce) {
            var evName = String(eventName);
            var funcs = this.m_events[evName];
            if (funcs) {
                var v = void 0;
                try {
                    for (
                        var funcs_1 = __values(funcs), funcs_1_1 = funcs_1.next();
                        !funcs_1_1.done;
                        funcs_1_1 = funcs_1.next()
                    ) {
                        var v_1 = funcs_1_1.value;
                        if (v_1[1])
                            try {
                                v_1[1](params);
                            } catch (err) {
                                Manager.getManager().dispatchEvent('UPLOAD_TXT', {
                                    stack: err.stack,
                                });
                            }
                    }
                } catch (e_1_1) {
                    e_1 = {
                        error: e_1_1,
                    };
                } finally {
                    try {
                        funcs_1_1 && !funcs_1_1.done && (_a = funcs_1.return) && _a.call(funcs_1);
                    } finally {
                        if (e_1) throw e_1.error;
                    }
                }
                for (var i = funcs.length - 1; i >= 0; i--) {
                    v = funcs[i];
                    v[3] && funcs.splice(i, 1);
                }
                0 == funcs.length && delete this.m_events[evName];
            }
            del && delete this.m_events[evName];
        } else this.m_cmds.push([eventName, params, del]);
    }
    addEventListener(eventName, obj, func, once) {
        void 0 === once && (once = false);
        var key = String(eventName);
        var funcs = this.m_events[key];
        if (!funcs) {
            funcs = [];
            this.m_events[key] = funcs;
        }
        var key2 = this.getNextIdx();
        funcs.push([obj, func, key2, once]);
        this._changeN(true);
        return key2;
    }
    removeEventListenerByTarget(obj) {
        var e_2, _a;
        var t = [];
        for (var k in this.m_events) {
            var v = this.m_events[k];
            for (var i = v.length - 1; i >= 0; i--) {
                var v2 = v[i];
                if (v2[0] == obj) {
                    v.splice(i, 1);
                    this._changeN(false);
                    break;
                }
            }
            v.length < 1 && t.push(k);
        }
        try {
            for (var t_1 = __values(t), t_1_1 = t_1.next(); !t_1_1.done; t_1_1 = t_1.next()) {
                var v = t_1_1.value;
                delete this.m_events[v];
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                t_1_1 && !t_1_1.done && (_a = t_1.return) && _a.call(t_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
    }
    removeEventListener(key) {
        key = String(key);
        for (var k in this.m_events) {
            var v = this.m_events[k];
            for (var i = 0; i < v.length; i++) {
                var v2 = v[i];
                if (key.endsWith(v2[2])) {
                    v.splice(i, 1);
                    this._changeN(false);
                    return;
                }
            }
        }
    }
    process(dt) {
        var cmd;
        while (this.m_cmds.length > 0) {
            cmd = this.m_cmds.shift();
            this.dispatchEvent(cmd[0], cmd[1], true, cmd[2]);
        }
    }
    _changeN(n) {
        this.m_count = this.m_count + (n ? 1 : -1);
        1 == this.m_count
            ? Manager.getManager().addToProcess(this)
            : 0 == this.m_count && Manager.getManager().removeProcess(this);
    }
    getNextIdx() {
        var e_3, _a;
        while (true) {
            var k1 = Tool.random(0, 1e4);
            var k2 = Tool.random(0, 1e4);
            var k3 = k1 + '-' + k2;
            var find = false;
            for (var key in this.m_events) {
                if (k3.endsWith(key)) {
                    find = true;
                    break;
                }
                var ary = this.m_events[key];
                try {
                    for (
                        var ary_1 = ((e_3 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                        !ary_1_1.done;
                        ary_1_1 = ary_1.next()
                    ) {
                        var ary2 = ary_1_1.value;
                        if (k3.endsWith(ary2[2])) {
                            find = true;
                            break;
                        }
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
                if (find) break;
            }
            if (!find) return k3;
        }
    }
    static m_instance = null;
}
export default JSEvent;
