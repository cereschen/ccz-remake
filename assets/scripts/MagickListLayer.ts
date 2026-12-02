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
class magicListLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.grays = [];
        this._bars = [];
    }
    _onCloseClick(sender, type) {
        if (2 != type) return;
        this.removeFromParent();
        this._fn(-1);
    }
    _dis(item, lackMp, enabled) {
        for (var i = 0; i < 2; i++)
            this.seekNodeByName('label' + i, item).color = enabled ? cc.color(0) : cc.color(8355711);
        var lab = this.seekNodeByName('label2', item);
        lab.color = enabled ? cc.color(0) : lackMp ? cc.color(139, 33, 33) : cc.color(8355711);
        this.seekCompByName(cc.Sprite, 'skill_0', item).setMaterial(0, this.grays[enabled ? 0 : 1]);
    }
    onCreate(data) {
        var e_1, _a;
        this._setBg('bg0');
        var c = data.c;
        this._character = c;
        this._fn = data.fn;
        var pro = c.mp_cur() / c.unit().mp();
        for (var i = 0; i < 2; i++) {
            var bar = this.seekCompByName(cc.ProgressBar, 'bg0/progressBar' + i);
            bar.progress = pro;
            this._bars.push(bar);
        }
        var lab = this.seekCompByName(cc.Label, 'label', this._bars[1].node);
        lab.string = c.mp_cur() + '/' + c.unit().mp();
        this.addTouchEventListener(this.seekNodeByName('Panel_cancel'), this._onCloseClick.bind(this));
        this.addTouchEventListener(this.seekNodeByName('bg0/button'), this._onCloseClick.bind(this));
        this.seekCompByName(cc.Label, 'bg0/label0').string = c.unit().name();
        var magics = c.magics();
        this._nodePools = new cc.NodePool();
        this._content = this.seekNodeByName('bg0/box2/scrollview/view/content');
        while (true) {
            var cn = this._content.children;
            if (cn.length < 1) break;
            var item_1 = cn[0];
            this.addTouchEventListener(item_1, this._onClick.bind(this));
            this._nodePools.put(item_1);
        }
        magics.sort(function (a, b) {
            return a - b;
        });
        var item;
        var _loop_1 = function (magic) {
            var icon = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.ICON);
            if (this_1._nodePools.size() > 0) item = this_1._nodePools.get();
            else {
                item = cc.instantiate(item);
                this_1.addTouchEventListener(item, this_1._onClick.bind(this_1));
            }
            item.parent = this_1._content;
            item['tag2'] = magic;
            var expend_mp = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.EXPEND_MP);
            do {
                if (0 == expend_mp) {
                    var expend_hp = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.EFFECT);
                    if (c.hp_cur() <= expend_hp) {
                        this_1._dis(item, false, false);
                        break;
                    }
                } else if (c.mp_cur() < expend_mp) {
                    this_1._dis(item, true, false);
                    break;
                }
                this_1._dis(item, false, true);
            } while (false);
            var sprite = this_1.seekCompByName(cc.Sprite, 'skill_0', item);
            this_1.loadByUrl(
                function (data) {
                    if (data.err) return;
                    sprite.spriteFrame = data.ret;
                },
                'Global/texture/Magic/' + (icon + 1) + '-1',
                cc.SpriteFrame,
            );
            var vv = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.HARM_RATE);
            void 0 != vv ? (vv /= 100) : (vv = '无');
            var vs = [Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.NAME), vv, expend_mp];
            for (var i = 0; i < 3; i++) this_1.seekCompByName(cc.Label, 'label' + i, item).string = String(vs[i]);
        };
        var this_1 = this;
        try {
            for (
                var magics_1 = __values(magics), magics_1_1 = magics_1.next();
                !magics_1_1.done;
                magics_1_1 = magics_1.next()
            ) {
                var magic = magics_1_1.value;
                _loop_1(magic);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                magics_1_1 && !magics_1_1.done && (_a = magics_1.return) && _a.call(magics_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
    }
    _onClick(sender, type) {
        switch (type) {
            case 0:
                var magic_1 = sender['tag2'];
                var expend_mp = Model.instance().magicData(magic_1, Config.MAGIC_ATTR_NAME.EXPEND_MP);
                this._bars[1].progress =
                    Math.max(0, this._character.mp_cur() - expend_mp) / this._character.unit().mp();
                this._unHandle();
                this.scheduleOnce(
                    (this._handle = () => {
                        this._handle = void 0;
                        this._bars[1].progress = this._character.mp_cur() / this._character.unit().mp();
                        this.addLayer(Instance.LAYER.MagicLayer, magic_1);
                    }),
                    1,
                );
                break;
            case 2:
                if (this._handle) {
                    this._unHandle();
                    var tag = sender['tag2'];
                    this.removeFromParent();
                    this._fn(tag);
                }
                break;
            case 3:
                this._bars[1].progress = this._character.mp_cur() / this._character.unit().mp();
                this._unHandle();
        }
    }
    _unHandle() {
        if (this._handle) {
            this.unschedule(this._handle);
            this._handle = void 0;
        }
    }
    @property(cc.Material)
    grays: any;
}
export default magicListLayer;
