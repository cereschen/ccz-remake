import UILayer from './UILayer';
import * as Config from './Config';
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
class BattleViewLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.map = null;
        this.sv = null;
        this.btn = null;
        this._nodes = [];
    }
    onCreate(data2) {
        var url = 'Global/texture/HM/HM_' + (data2.map + 1) + '-1';
        this.loadByUrl(
            (data) => {
                var e_1, _a;
                if (data.err) return;
                this.map.spriteFrame = data.ret;
                var size = this.map.node.getContentSize();
                var w = size.width;
                var h = size.height;
                this.sv.content.getComponent(cc.Layout).updateLayout();
                var idx = 0;
                try {
                    for (var _b = __values(data2.pos), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var pos = _c.value;
                        var btn = void 0;
                        if (0 == idx) btn = this.btn;
                        else {
                            btn = cc.instantiate(this.btn);
                            btn.parent = this.btn.parent;
                        }
                        var x = pos[0];
                        var y = pos[1];
                        this._nodes.push(btn);
                        btn.position = cc.v3(
                            x * Config.TITLE_SIZE - w / 2 + Config.TITLE_SIZE / 2,
                            -(y * Config.TITLE_SIZE - h / 2) - Config.TITLE_SIZE / 2,
                        );
                        this.seekCompByName(cc.Label, 'label', btn).string = String(idx + 1);
                        idx++;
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
                this.dispatchEvent('BATTLE_VIEW_INIT_OVER');
            },
            url,
            cc.SpriteFrame,
        );
        this.addEventListener('BATTLE_UNIT_N', (n) => {
            var e_2, _a;
            var c1 = cc.color(255, 255, 255);
            var c2 = cc.color(255, 0, 0);
            var i = 0;
            try {
                for (var _b = __values(this._nodes), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var node = _c.value;
                    var b = i == n;
                    node.color = b ? c2 : c1;
                    node.opacity = b ? 255 : 128;
                    i++;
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
        });
    }
    @property(cc.Sprite)
    map: any;
    @property(cc.ScrollView)
    sv: any;
    @property(cc.Node)
    btn: any;
}
export default BattleViewLayer;
