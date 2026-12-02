import UILayer from './UILayer';
import UserDefault from './UserDefault';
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
class LoadGameLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item = null;
        this.imgs = [];
    }
    onCreate() {
        var e_1, _a;
        this._setBg('bg1');
        var ud = UserDefault.getInstance();
        var ary = [];
        for (var i = 0; i < 21; i++) {
            var data = ud.getStringForKey('save' + i, '');
            if (data.length < 1) {
                ary.push({
                    index: i + 1,
                    time: 0,
                });
                continue;
            }
            var info = JSON.parse(data);
            info.index = i;
            ary.push(info);
        }
        ary.sort(function (a, b) {
            return b.time - a.time;
        });
        var first = true;
        var _loop_1 = (info) => {
            var i = info.index;
            var item2;
            if (first) {
                first = false;
                item2 = this_1.item;
            } else {
                item2 = cc.instantiate(this_1.item);
                item2.parent = this_1.item.parent;
            }
            item2['tag2'] = i;
            var lab0 = this_1.seekCompByName(cc.Label, 'label0', item2);
            var str = String(i + 1);
            str.length < 2 && (str = ' ' + str);
            lab0.string = 'No.' + str;
            var lab1 = this_1.seekCompByName(cc.Label, 'label1', item2);
            var lab2 = this_1.seekCompByName(cc.Label, 'label2', item2);
            var have = info.hasOwnProperty('name');
            var c = have ? cc.color(0) : cc.color(9605778);
            lab0.node.color = c;
            lab1.node.color = c;
            lab2.node.color = c;
            if (have) {
                lab1.string = '战役' + info.model.game['stage'];
                lab2.string = info.name;
                this_1.addTouchEventListener(item2, (sender, type) => {
                    1 != type && (sender.getComponent(cc.Sprite).spriteFrame = this.imgs[0 == type ? 1 : 0]);
                    if (2 != type) return;
                    var tag = item2['tag2'];
                    var lab2 = this.seekCompByName(cc.Label, 'label2', item2);
                    this.addLayer(Instance.LAYER.MsgBox, {
                        txt:
                            '进度No.' +
                            (tag + 1) +
                            ':' +
                            lab2.string +
                            '，可以读取吗？',
                        fn: (val) => {
                            if (0 == val && -1 != tag) {
                                var str_1 = UserDefault.getInstance().getStringForKey('save' + tag, '');
                                var data = JSON.parse(str_1);
                                Model.destoryInstance();
                                Model.instance().loadGame(data.model);
                                if (data.battle) {
                                    if (2 == data.battle) {
                                        Model.instance().nextStage();
                                        this.replaceScene(Config.STAGE.HALL_SCENE);
                                    } else this.replaceScene(Config.STAGE.BATTLE_SCENE, data);
                                } else this.replaceScene(Config.STAGE.HALL_SCENE, data);
                            }
                        },
                    });
                });
            } else {
                lab1.string = '---';
                lab2.string = '---';
            }
        };
        var this_1 = this;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var info = ary_1_1.value;
                _loop_1(info);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        this.addTouchEventListener(this.seekCompByName(cc.Button, 'bg1/button'), this._touch.bind(this));
        this.addTouchEventListener(this.seekCompByName(cc.Button, 'Panel_cancel'), this._touch.bind(this));
    }
    _touch(sender, type) {
        if (2 != type) return;
        this.removeFromParent();
    }
    @property(cc.Node)
    item: any;
    @property(cc.SpriteFrame)
    imgs: any;
}
export default LoadGameLayer;
