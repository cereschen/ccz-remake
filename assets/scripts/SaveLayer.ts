import UILayer from './UILayer';
import UserDefault from './UserDefault';
import Instance from './Instance';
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
class SaveLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.imgs = [];
        this._isTip = true;
    }
    releaseSelf() {
        this._nodePool.clear();
    }
    onCreate(data) {
        var e_1, _a, e_2, _b;
        if (data) {
            this._callback = data.func;
            this._isTip = data.tip;
        }
        this._setBg('bg1');
        var ary2 = ['Panel_cancel', 'bg1/button'];
        try {
            for (var ary2_1 = __values(ary2), ary2_1_1 = ary2_1.next(); !ary2_1_1.done; ary2_1_1 = ary2_1.next()) {
                var name = ary2_1_1.value;
                var btn = this.seekCompByName(cc.Button, name);
                this.addTouchEventListener(btn, (sender, type) => {
                    if (2 != type) return;
                    this._callback && this._callback();
                    this.removeFromParent();
                });
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                ary2_1_1 && !ary2_1_1.done && (_a = ary2_1.return) && _a.call(ary2_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        var ud = UserDefault.getInstance();
        var ary = [];
        for (var i = 0; i < 20; i++) {
            var data_1 = ud.getStringForKey('save' + i, '');
            if (data_1.length < 1) {
                ary.push({
                    index: i,
                    time: 0,
                });
                continue;
            }
            var info = JSON.parse(data_1);
            info.index = i;
            ary.push(info);
        }
        ary.sort(function (a, b) {
            return a.time - b.time;
        });
        this._content = this.seekNodeByName('bg1/box2/scrollview/view/content');
        this._nodePool = new cc.NodePool();
        while (true) {
            var cn = this._content.children;
            if (cn.length < 1) break;
            var item2_1 = cn[0];
            this.addTouchEventListener(item2_1, this._onClick.bind(this));
            this._nodePool.put(item2_1);
        }
        var item2;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var info = ary_1_1.value;
                if (this._nodePool.size() > 0) item2 = this._nodePool.get();
                else {
                    item2 = cc.instantiate(item2);
                    this.addTouchEventListener(item2, this._onClick.bind(this));
                }
                item2.parent = this._content;
                var i = info.index;
                item2['tag2'] = i;
                var lab0 = this.seekCompByName(cc.Label, 'label0', item2);
                var index = String(i + 1);
                1 == index.length && (index = ' ' + index);
                lab0.string = 'No.' + index;
                var lab1 = this.seekCompByName(cc.Label, 'label1', item2);
                var lab2 = this.seekCompByName(cc.Label, 'label2', item2);
                var have = info.hasOwnProperty('name');
                if (have) {
                    lab1.string = '战役' + info.model.game['stage'];
                    lab2.string = info.name;
                } else {
                    lab1.string = '---';
                    lab2.string = '未使用保存进度';
                }
            }
        } catch (e_2_1) {
            e_2 = {
                error: e_2_1,
            };
        } finally {
            try {
                ary_1_1 && !ary_1_1.done && (_b = ary_1.return) && _b.call(ary_1);
            } finally {
                if (e_2) throw e_2.error;
            }
        }
    }
    _onClick(sender, type) {
        1 != type && (sender.getComponent(cc.Sprite).spriteFrame = this.imgs[0 == type ? 1 : 0]);
        if (2 != type) return;
        var tag = sender['tag2'];
        var lab2 = this.seekCompByName(cc.Label, 'label2', sender);
        this.addLayer(Instance.LAYER.MsgBox, {
            txt: '进度No.' + (tag + 1) + ':' + lab2.string + '，可以保存吗？',
            fn: (val) => {
                if (0 == val) {
                    this.dispatchEvent(
                        'SAVE_GAME',
                        {
                            idx: tag,
                            func: () => {
                                this._isTip
                                    ? this.addLayer(Instance.LAYER.MsgBox, {
                                          txt: '保存完毕。',
                                          flag: 1,
                                          fn: (val) => {
                                              this.removeLayer(Instance.LAYER.SaveLayer);
                                          },
                                      })
                                    : this.removeLayer(Instance.LAYER.SaveLayer);
                            },
                        },
                        true,
                    );
                    this._callback && this._callback();
                }
            },
        });
    }
    @property(cc.SpriteFrame)
    imgs: any;
}
export default SaveLayer;
