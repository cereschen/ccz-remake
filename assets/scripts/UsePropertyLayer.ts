import * as Config from './Config';
import Instance from './Instance';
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
class UsePropertyLayer extends InfoBaseLayer {
    constructor() {
        super(...arguments);
    }
    releaseSelf() {
        this._nodePool.clear();
    }
    _unHandle() {
        if (this._handle3) {
            this.unschedule(this._handle3);
            this._handle3 = void 0;
        }
    }
    onCreate(data) {
        var e_1, _a, e_2, _b;
        this._setBg('bg');
        super.onCreate(data);
        this._callback2 = data.func;
        var names = ['bg/button', 'Panel_cancel'];
        try {
            for (
                var names_1 = __values(names), names_1_1 = names_1.next();
                !names_1_1.done;
                names_1_1 = names_1.next()
            ) {
                var name = names_1_1.value;
                var node = this.seekNodeByName(name);
                this.addTouchEventListener(node, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                    data.func();
                });
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                names_1_1 && !names_1_1.done && (_a = names_1.return) && _a.call(names_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        var items222 = Model.instance().itemStore().allItem(Config.ITEM_CATEGORY_FLAG.PROPERTY);
        this._bags = items222;
        this._nodePool = new cc.NodePool();
        this._content = this.seekNodeByName('bg/box2/scrollview/view/content');
        while (true) {
            var cn = this._content.children;
            if (cn.length < 1) break;
            var item_1 = cn[0];
            this.addTouchEventListener(item_1, this._onClick.bind(this));
            this._nodePool.put(item_1);
        }
        var idx = 0;
        var item;
        var _loop_1 = function (item1) {
            if (this_1._nodePool.size() > 0) item = this_1._nodePool.get();
            else {
                item = cc.instantiate(item);
                this_1.addTouchEventListener(item, this_1._onClick.bind(this_1));
            }
            item.parent = this_1._content;
            item['tag2'] = idx;
            var sp = this_1.seekCompByName(cc.Sprite, 'box2/icon', item);
            this_1.loadByUrl(
                function (data) {
                    if (data.err) return;
                    sp.spriteFrame = data.ret;
                },
                'Global/texture/Item/' + item1.icon() + '-1',
                cc.SpriteFrame,
            );
            var skill1 = item1.skills()[0];
            var skill = Model.instance().getSkill(skill1.i);
            var ary = [item1.name(), skill.name, item1.count()];
            for (var i = 0; i < 3; i++) {
                var lab = this_1.seekCompByName(cc.Label, 'label' + i, item);
                lab.string = String(ary[i]);
            }
            idx++;
        };
        var this_1 = this;
        try {
            for (
                var items222_1 = __values(items222), items222_1_1 = items222_1.next();
                !items222_1_1.done;
                items222_1_1 = items222_1.next()
            ) {
                var item1 = items222_1_1.value;
                _loop_1(item1);
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                items222_1_1 && !items222_1_1.done && (_b = items222_1.return) && _b.call(items222_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
        var sv = this.seekCompByName(cc.ScrollView, 'bg/box2/scrollview');
        sv.scrollToTop();
    }
    _onClick(sender, type) {
        var tag = sender['tag2'];
        switch (type) {
            case 0:
                this._unHandle();
                this.scheduleOnce(
                    (this._handle3 = () => {
                        this._handle3 = void 0;
                        this.addLayer(Instance.LAYER.ItemLayer, this._bags[tag]);
                    }),
                    1,
                );
                break;
            case 2:
                if (this._handle3) {
                    this._unHandle();
                    this.removeFromParent();
                    this._callback2(this._bags[tag]);
                }
                break;
            case 3:
                this._unHandle();
        }
    }
}
export default UsePropertyLayer;
