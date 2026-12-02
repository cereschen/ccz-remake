import FightUnit from './FightUnit';
import Battle from './Battle';
import UILayer from './UILayer';
import * as Manager from './Manager';
import * as Config from './Config';
import Model from './Model';
import * as BattleConfg from './BattleConfg';
import { createCoroutine } from './CoroutineHelper';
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
async function _process(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    for (const ary of data.ary) {
        for (const node of ary) {
            node.active = false;
        }
    }
    for (const ary of data.ary) {
        delegate.delay(data.helper);
        await helper.wait();
        for (const node of ary) {
            node.active = true;
        }
    }
    delegate.delay(data.helper);
    await helper.wait();
    delegate.over();
}
async function _enter(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    const c = data.c;
    const avatar = c.avatar();
    delegate.loadRes(avatar, function (res) {
        helper.next(res);
    });
    const res = await helper.wait();
    const isMine = data.isMine;
    const c1 = FightUnit.createWithInfo(delegate, data.contain, c, res);
    delegate.setUnit(isMine ? 1 : 0, c1);
    c1.setActionDir(BattleConfg.CHARACTER_ACTION.ENTER, function () {
        helper.next();
    });
    await helper.wait();
    c1.setActionDir(data.action, function () {
        helper.next();
    });
    await helper.wait();
    delegate.say2(data.info, isMine, function () {
        helper.next();
    });
    await helper.wait();
    data.func();
}
@ccclass
class FightLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.gray = null;
        this.def = null;
        this.highLight = null;
        this.unitAnime = null;
        this._cs = [];
        this._cs2 = [];
        this._labs = [];
        this._says = [];
    }
    delay(helper) {
        this.scheduleOnce(function () {
            helper.next();
        }, 0.5);
    }
    over() {
        this._bgs[0].runAction(cc.sequence(cc.fadeOut(2), cc.hide()));
        var bg = this._bgs[1];
        bg.opacity = 0;
        bg.active = true;
        bg.runAction(
            cc.sequence(
                cc.fadeIn(2),
                cc.callFunc(() => {
                    this._func();
                }),
            ),
        );
    }
    loadRes(avatar, func) {
        var fs = Manager.getManager().getCurScene();
        fs._battleLayer._loadUnitRes(avatar, func);
    }
    say(isMine, info, delay) {
        void 0 === delay && (delay = false);
        this._battleLayer.pause();
        this.say2(info, isMine, this._battleLayer.resume.bind(this._battleLayer));
    }
    say2(info, isMine, func) {
        var node = this._says[isMine ? 1 : 0];
        node.active = true;
        var label = this.seekCompByName(cc.Label, 'label', node);
        label.string = '';
        this._curLab = label;
        this._nextString = info;
        this._callback = func;
        var t = 0.02 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.schedule(
            (this._handle = () => {
                this._curLab.string += this._nextString.substring(0, 1);
                this._nextString = this._nextString.substring(1);
                if (0 == this._nextString.length) {
                    this.unschedule(this._handle);
                    this._handle = null;
                    this._enabledAutoClose();
                }
            }),
            t,
            cc.macro.REPEAT_FOREVER,
        );
    }
    _enabledAutoClose() {
        var t = 0.8 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.scheduleOnce(() => {
            this._callback();
        }, t);
    }
    attack1(isMine, action, crit) {
        var src = this._cs2[0];
        var dsc = this._cs2[1];
        if (isMine) {
            var t = src;
            src = dsc;
            dsc = t;
        }
        src.node().parent.zIndex = 1;
        dsc.node().parent.zIndex = 0;
        var anime = src.getArmature();
        anime['__cb0'] = (name) => {
            if ('hit' == name) {
                anime['__cb0'] = void 0;
                var action2 = void 0;
                switch (action) {
                    case 0:
                        action2 = BattleConfg.CHARACTER_ACTION.SHOU_GONG_JI;
                        this.playSoundEffect(1 == crit ? Config.SOUND_INDEX.HARM_ZHONG : Config.SOUND_INDEX.HARM_QING);
                        break;
                    case 1:
                        action2 = BattleConfg.CHARACTER_ACTION.FANG_YU;
                        this.playSoundEffect(
                            1 == crit ? Config.SOUND_INDEX.BLOCK_ZHONG : Config.SOUND_INDEX.BLOCK_QING,
                        );
                        break;
                    case 2:
                        action2 = BattleConfg.CHARACTER_ACTION.GE_DANG_HOU_TUI;
                        this.playSoundEffect(
                            1 == crit ? Config.SOUND_INDEX.BLOCK_ZHONG : Config.SOUND_INDEX.BLOCK_QING,
                        );
                        break;
                    case 3:
                        this.playSoundEffect(Config.SOUND_INDEX.HUI_KONG);
                        action2 = BattleConfg.CHARACTER_ACTION.HOU_TUI;
                        break;
                    case 4:
                        this.playSoundEffect(Config.SOUND_INDEX.HUI_KONG);
                        action2 = BattleConfg.CHARACTER_ACTION.SHAN_DUO_RAO_QIAN;
                }
                this._battleLayer.pause();
                dsc.setActionDir(action2, () => {
                    this._battleLayer.resume();
                });
            }
        };
        this._battleLayer.pause();
        src.setActionDir(
            crit ? BattleConfg.CHARACTER_ACTION.XULI_GONGJI : BattleConfg.CHARACTER_ACTION.GONG_JI3,
            () => {
                this._battleLayer.resume();
            },
        );
    }
    attack2(isMine, action, isHit) {
        var src = this._cs2[0];
        var dsc = this._cs2[1];
        if (isMine) {
            var t = src;
            src = dsc;
            dsc = t;
        }
        src.node().parent.zIndex = 1;
        dsc.node().parent.zIndex = 0;
        var action1;
        var action2;
        switch (action) {
            case 0:
                action1 = BattleConfg.CHARACTER_ACTION.YUAN_DI_GONGJI;
                action2 =
                    1 == isHit
                        ? BattleConfg.CHARACTER_ACTION.YUAN_DI_GONGJI_FANGYU
                        : BattleConfg.CHARACTER_ACTION.YUAN_DI_GONGJI_SHOUSHANG;
                break;
            case 1:
                action1 = BattleConfg.CHARACTER_ACTION.YIDONG_GONGJI;
                action2 =
                    1 == isHit
                        ? BattleConfg.CHARACTER_ACTION.YUAN_DI_GONGJI_FANGYU
                        : BattleConfg.CHARACTER_ACTION.YUAN_DI_GONGJI_SHOUSHANG;
                break;
            case 2:
                action1 = BattleConfg.CHARACTER_ACTION.HUXIANG_CHONGFENG;
                action2 = BattleConfg.CHARACTER_ACTION.HUXIANG_CHONGFENG;
                this._battleLayer.pause();
                dsc.setActionDir(action1, this._battleLayer.resume.bind(this._battleLayer));
        }
        var anime = src.getArmature();
        anime['__cb0'] = (name) => {
            if (name.endsWith('hit')) {
                anime['__cb0'] = void 0;
                this.playSoundEffect(1 == isHit ? Config.SOUND_INDEX.BLOCK_QING : Config.SOUND_INDEX.HARM_QING);
                this._battleLayer.pause();
                dsc.setActionDir(action2, this._battleLayer.resume.bind(this._battleLayer));
            }
        };
        this._battleLayer.pause();
        src.setActionDir(action1, this._battleLayer.resume.bind(this._battleLayer));
    }
    setAction(isMine, action) {
        var src = this._cs2[0];
        var dsc = this._cs2[1];
        if (isMine) {
            var t = src;
            src = dsc;
            dsc = t;
        }
        src.node().parent.zIndex = 1;
        dsc.node().parent.zIndex = 0;
        this._battleLayer.pause();
        src.setActionDir(action, this._battleLayer.resume.bind(this._battleLayer));
    }
    showUnit(isMine, info, action) {
        var idx = isMine ? 1 : 0;
        var c = this._cs[idx];
        var contain = this.seekNodeByName('unit' + idx, this._bgs[1]);
        this._battleLayer.pause();
        var helper = createCoroutine();
        _enter(helper);
        helper.next({
            delegate: this,
            helper: helper,
            c: c,
            func: this._battleLayer.resume.bind(this._battleLayer),
            action: action,
            info: info,
            isMine: isMine,
            contain: contain,
        });
    }
    setUnit(idx, c) {
        this._cs2[idx] = c;
    }
    showStart() {
        var e_5, _a, e_6, _b;
        this._battleLayer.pause();
        try {
            for (var _c = __values(this._labs), _d = _c.next(); !_d.done; _d = _c.next()) {
                var lab = _d.value;
                lab.node.zIndex = 10;
                lab.node.active = true;
            }
        } catch (e_5_1) {
            e_5 = {
                error: e_5_1,
            };
        } finally {
            try {
                _d && !_d.done && (_a = _c.return) && _a.call(_c);
            } finally {
                if (e_5) throw e_5.error;
            }
        }
        this.scheduleOnce(() => {
            var e_7, _a;
            try {
                for (var _b = __values(this._labs), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var lab = _c.value;
                    lab.node.active = false;
                }
            } catch (e_7_1) {
                e_7 = {
                    error: e_7_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_7) throw e_7.error;
                }
            }
            this._battleLayer.resume();
        }, 1);
        try {
            for (var _e = __values(this._says), _f = _e.next(); !_f.done; _f = _e.next()) {
                var node = _f.value;
                node.active = false;
            }
        } catch (e_6_1) {
            e_6 = {
                error: e_6_1,
            };
        } finally {
            try {
                _f && !_f.done && (_b = _e.return) && _b.call(_e);
            } finally {
                if (e_6) throw e_6.error;
            }
        }
    }
    death(isMine, func) {
        var idx = isMine ? 0 : 1;
        var c = this._cs2[idx];
        c.setActionDir(BattleConfg.CHARACTER_ACTION.DEATH, func);
        var c1 = this._cs[idx];
        c1.setCurHp(0);
        this._deathIdx = idx;
    }
    deathInfo() {
        if (void 0 == this._deathIdx) return;
        return {
            idx: this._deathIdx,
            cs: this._cs,
        };
    }
    onCreate(data) {
        this._setBg('bg/bg0');
        this._cs = [data.c2, data.c1];
        this._func = data.func;
        this._battleLayer = this.getLayer(Battle.LAYER.BattleLayer);
        this._bgs = [];
        for (var i = 0; i < 2; i++) {
            var node = this.seekNodeByName('bg/bg' + i);
            this._bgs.push(node);
            for (var j = 0; j < 2; j++) {
                var lab = this.seekCompByName(cc.Label, 'label' + j, node);
                var c4 = this._cs[j];
                lab.string = c4.unit().name();
            }
        }
        this._bgs[0].active = true;
        this._bgs[1].active = false;
        for (var i = 2; i < 4; i++) {
            var lab = this.seekCompByName(cc.Label, 'label' + i, this._bgs[1]);
            lab.node.active = false;
            this._labs.push(lab);
        }
        for (var i = 0; i < 2; i++) {
            var node = this.seekNodeByName('bg/bg1/say' + i);
            node.active = false;
            this._says.push(node);
            this.change_face(i);
        }
        var array = [];
        array.push([this.seekNodeByName('bg/bg0/label0'), this.seekNodeByName('bg/mask0/face')]);
        array.push([this.seekNodeByName('bg/bg0/label')]);
        array.push([this.seekNodeByName('bg/bg0/label1'), this.seekNodeByName('bg/mask1/face')]);
        var helper = createCoroutine();
        _process(helper);
        helper.next({
            ary: array,
            delegate: this,
            helper: helper,
        });
        this.addEventListener('UNIT_ATTR_CHANGE', (param) => {
            if (param.attr != Config.UNIT_ATTR_NAME.FACE) return;
            for (var i = 0; i < 2; i++)
                if (param.id == this._cs[i].unit().id()) {
                    this.change_face(i);
                    break;
                }
        });
    }
    change_face(i) {
        var sp3 = this.seekCompByName(cc.Sprite, 'bg/mask' + i + '/face');
        var url =
            'Global/texture/Head/' + Model.instance().unitData(this._cs[i].unit().id(), Config.UNIT_ATTR_NAME.FACE);
        this.loadByUrl(
            function (data) {
                if (data.err) return;
                sp3.spriteFrame = data.ret;
            },
            url,
            cc.SpriteFrame,
        );
    }
    end() {
        this.removeFromParent();
    }
    @property(cc.Material)
    gray: any;
    @property(cc.Material)
    def: any;
    @property(cc.Material)
    highLight: any;
    @property(cc.JsonAsset)
    unitAnime: any;
}
export default FightLayer;
