import Hall from './Hall';
import HallUnit from './HallUnit';
import Head from './Head';
import Model from './Model';
import StageLayer from './StageLayer';
import * as Config from './Config';
import Instance from './Instance';
import * as RControlScript_1 from './RControlScript';
import Unit from './Unit';
import UserDefault from './UserDefault';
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
async function loadGameScript(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    delegate._setBg2(data.sceneType, data.sceneIdx, function () {
        helper.next();
    });
    await helper.wait();
    const units = data.units;
    for (const unit of units) {
        delegate._showHallUnit(unit[0], unit[1], unit[2], unit[3], unit[4], function () {
            helper.next();
        });
        await helper.wait();
    }
    delegate.draw();
    delegate.setMenuVisible(true);
    if (data.hasOwnProperty('name')) {
        const model = Model.instance();
        delegate.info2(model.stageName(), function () {
            helper.next();
        });
        await helper.wait();
    }
    delegate.loadOver();
}
enum BTN_INDEX {
    BATTLE = 1,
    TRAIN = 2,
}
var MAP_W = 100;
var MAP_H = 100;
const { ccclass, property } = cc._decorator;
@ccclass
class HallLayer extends StageLayer {
    constructor() {
        super(...arguments);
        this.Map = null;
        this._units = [];
        this.RRAnime = null;
    }
    battlePos() {
        return this._battlePos;
    }
    loadOver() {
        this.playBackgroundSound(this._soundIdx);
    }
    save(data) {
        var model = Model.instance();
        data.name = model.eventName() + ' ' + model.stageName();
        data.time = Math.floor(new Date().getTime() / 1e3);
        data.battle = 0;
        this._saveSelf(data);
    }
    _saveSelf(data) {
        var e_2, _a;
        super.save(data);
        data.enterLimit = this._enterLimit;
        data.sceneType = this._sceneType;
        data.sceneIdx = this._sceneIdx;
        var units = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                var unit2 = [];
                unit.save(unit2);
                units.push(unit2);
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
        data.units = units;
        data.battlePos = this._battlePos;
    }
    loadGame(data) {
        super.loadGame(data);
        this._enterLimit = data.enterLimit;
        this._sceneType = data.sceneType;
        this._sceneIdx = data.sceneIdx;
        this._battlePos = data.battlePos;
        var helper = createCoroutine();
        loadGameScript(helper);
        helper.next({
            delegate: this,
            helper: helper,
            units: data.units,
            sceneType: data.sceneType,
            sceneIdx: data.sceneIdx,
            soundIdx: data.soundIdx,
        });
    }
    onCreate(data) {
        super.onCreate(data);
        if (data && data.hasOwnProperty('isTrain')) {
            data = Model.instance()._hallTempData;
            Model.instance().setStageName(data.stageName);
            Model.instance().setEventName(data.eventName);
            Model.instance()._hallTempData = void 0;
        }
        data || this.addLayer(Hall.LAYER.SkipLayer);
        this._map = this.seekCompByName(cc.Sprite, 'map');
        var size = this.node.getContentSize();
        this._w = size.width / 160;
        this._h = size.height / 200;
        this.addEventListener('SHOW_SAY', (id) => {
            var e_3, _a;
            var find = false;
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    if (unit.id() == id) {
                        if (this._lastSayRmapobj != unit) {
                            this._lastSayRmapobj && this._lastSayRmapobj.showQiPao(false);
                            this._lastSayRmapobj = unit;
                            unit.showQiPao(true);
                        }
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
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_3) throw e_3.error;
                }
            }
            if (!find && this._lastSayRmapobj) {
                this._lastSayRmapobj.showQiPao(false);
                this._lastSayRmapobj = null;
            }
        });
        this.addEventListener('HIDE_SAY', () => {
            if (this._lastSayRmapobj) {
                this._lastSayRmapobj.showQiPao(false);
                this._lastSayRmapobj = null;
            }
        });
        this.addEventListener('HALL_COMMAND', (tag) => {
            switch (tag) {
                case -1:
                    var model = Model.instance();
                    this.addLayer(Hall.LAYER.HallMenuLayer, {
                        eventName: model.eventName(),
                        stageName: model.stageName(),
                    });
                    break;
                case 0:
                    do {
                        this.addLayer(Hall.LAYER.StartBattleLayer, {
                            enterLimit: this._enterLimit,
                            func: (arys) => {
                                var e_4, _a;
                                if (arys) {
                                    this.playSoundEffect(Config.SOUND_INDEX.FIGHT);
                                    var units = [];
                                    try {
                                        for (
                                            var arys_1 = ((e_4 = void 0), __values(arys)), arys_1_1 = arys_1.next();
                                            !arys_1_1.done;
                                            arys_1_1 = arys_1.next()
                                        ) {
                                            var idx = arys_1_1.value;
                                            units.push(Model.instance().unit(idx));
                                        }
                                    } catch (e_4_1) {
                                        e_4 = {
                                            error: e_4_1,
                                        };
                                    } finally {
                                        try {
                                            arys_1_1 && !arys_1_1.done && (_a = arys_1.return) && _a.call(arys_1);
                                        } finally {
                                            if (e_4) throw e_4.error;
                                        }
                                    }
                                    Model.instance().setBattleUnits(units);
                                    this._run_Helper(['battle'], this._scriptOver.bind(this));
                                }
                            },
                        });
                    } while (false);
                    break;
                case 1:
                    this._run_Helper(['store'], (id) => {
                        this.addLayer(Hall.LAYER.EquipLayer, id);
                    });
                    break;
                case 2:
                    this._run_Helper(['buy'], (data) => {
                        this.addLayer(Hall.LAYER.BuyLayer, data);
                    });
                    break;
                case 3:
                    this._run_Helper(['sell'], (unit_id) => {
                        this.addLayer(Hall.LAYER.SellLayer, unit_id);
                    });
                    break;
                case 4:
                    do {
                        var layer = this.getLayer(Hall.LAYER.StartBattleLayer);
                        if (layer) {
                            layer.node.active = true;
                            break;
                        }
                        this._run_Helper(['train'], () => {
                            this._isEnd &&
                                this.replaceScene(Config.STAGE.BATTLE_SCENE, {
                                    isTrain: true,
                                });
                        });
                    } while (false);
            }
        });
        this.addEventListener('AUTO_EQUIPS', () => {
            this._run_Helper(['auto_equips'], (isRef) => {
                isRef && this.dispatchEvent('AUTO_EQUIPS_OVER');
            });
        });
        this.addEventListener('AUTO_DEPLOY', () => {
            this._run_Helper(['battle_units'], (ids) => {
                ids && this.dispatchEvent('AUTO_DEPLOY_OVER', ids);
            });
        });
        this.addEventListener('ITEM_SELL', (item) => {
            this._run_Helper(['item_sell', item]);
        });
        data ? this.loadGame(data) : this._run_Helper(void 0, this._scriptOver.bind(this));
        this.addEventListener('SKIP', () => {
            this._skip = true;
        });
        this.addEventListener('CHANGE_MENU_STATE', (menuVisible) => {
            do {
                if (menuVisible) {
                    if (!this._skip) {
                        this.removeLayer(Hall.LAYER.SkipLayer);
                        break;
                    }
                    this._skip = false;
                    this.removeLayer(Hall.LAYER.SkipLayer);
                    this.playBackgroundSound(this._soundIdx);
                    break;
                }
                if (this.hasLayer(Hall.LAYER.SkipLayer)) break;
                this.addLayer(Hall.LAYER.SkipLayer);
            } while (false);
        });
    }
    _scriptOver() {
        do {
            if (this._isEnd) {
                if (this._game_end) {
                    this.replaceScene(Config.STAGE.LOGIN_SCENE);
                    break;
                }
                Model.instance().nextStage();
                this.replaceScene(Config.STAGE.BATTLE_SCENE);
                break;
            }
        } while (false);
    }
    startTrain() {
        var e_5, _a;
        var units = Model.instance().units();
        var len = 0;
        try {
            for (
                var units_2 = __values(units), units_2_1 = units_2.next();
                !units_2_1.done;
                units_2_1 = units_2.next()
            ) {
                var unit = units_2_1.value;
                if (unit.leave()) continue;
                len++;
            }
        } catch (e_5_1) {
            e_5 = {
                error: e_5_1,
            };
        } finally {
            try {
                units_2_1 && !units_2_1.done && (_a = units_2.return) && _a.call(units_2);
            } finally {
                if (e_5) throw e_5.error;
            }
        }
        var n = Math.max(Math.floor((len / 3) * 2), 1);
        this.pause();
        this.addLayer(Hall.LAYER.StartBattleLayer, {
            enterLimit: [1, n, []],
            flag: 1,
            func: (arys) => {
                var e_6, _a;
                if (arys) {
                    this.playSoundEffect(Config.SOUND_INDEX.FIGHT);
                    var hallTempData = {};
                    this._saveSelf(hallTempData);
                    hallTempData['stageName'] = Model.instance().stageName();
                    hallTempData['eventName'] = Model.instance().eventName();
                    Model.instance()._hallTempData = hallTempData;
                    var units_3 = [];
                    try {
                        for (
                            var arys_2 = __values(arys), arys_2_1 = arys_2.next();
                            !arys_2_1.done;
                            arys_2_1 = arys_2.next()
                        ) {
                            var idx = arys_2_1.value;
                            units_3.push(Model.instance().unit(idx));
                        }
                    } catch (e_6_1) {
                        e_6 = {
                            error: e_6_1,
                        };
                    } finally {
                        try {
                            arys_2_1 && !arys_2_1.done && (_a = arys_2.return) && _a.call(arys_2);
                        } finally {
                            if (e_6) throw e_6.error;
                        }
                    }
                    Model.instance().setBattleUnits(units_3);
                    this.scriptPush(true);
                } else this.scriptPush(false);
                this.resume();
            },
        });
        return null;
    }
    delay(delay) {
        if (this._skip) return;
        super.delay(delay);
    }
    _run_Helper(argv, callback) {
        void 0 === argv && (argv = void 0);
        void 0 === callback && (callback = void 0);
        var _helper = createCoroutine();
        RControlScript_1.RControlScript(_helper);
        var idx33 = Model.instance().stage();
        var name = 'Global/data/PyScript/R/R_' + idx33;
        var data = {
            delegate: this,
            helper: _helper,
            filename: name,
            func: callback,
            argv: argv,
        };
        _helper.next(data);
    }
    setPyManager(manager) {
        super.setPyManager(manager);
        manager.add_var('stage', this);
    }
    layer(name) {
        return this.getLayer(Hall.LAYER[name]);
    }
    unitLeave(manager) {
        do {
            var params = manager.params();
            var unit = Model.instance().getMineunitById(params[0]);
            if (!unit) break;
            unit.setLeave(true);
        } while (false);
    }
    setBattlePos(mapIdx, infos) {
        this._battlePos = {
            map: mapIdx,
            pos: infos,
        };
    }
    ending(manager) {
        var params = manager.params();
        var type = params[0];
        var ending = UserDefault.getInstance().getIntegerForKey('ENDING', 0);
        switch (type) {
            case 0:
                ending |= 1;
                break;
            case 1:
                ending |= 2;
                break;
            case 2:
                ending |= 4;
        }
        UserDefault.getInstance().setIntegerForKey('ENDING', ending);
        this._game_end = true;
    }
    masterId() {
        var e_7, _a;
        var id = 0;
        do {
            if (void 0 != this._mainunitId2) {
                id = this._mainunitId2;
                break;
            }
            var enterLimit = this._enterLimit[3];
            if (!enterLimit) break;
            try {
                for (
                    var enterLimit_1 = ((e_7 = void 0), __values(enterLimit)), enterLimit_1_1 = enterLimit_1.next();
                    !enterLimit_1_1.done;
                    enterLimit_1_1 = enterLimit_1.next()
                ) {
                    var idx = enterLimit_1_1.value;
                    if (0 == idx) {
                        id = this._enterLimit[2][0];
                        break;
                    }
                }
            } catch (e_7_1) {
                e_7 = {
                    error: e_7_1,
                };
            } finally {
                try {
                    enterLimit_1_1 && !enterLimit_1_1.done && (_a = enterLimit_1.return) && _a.call(enterLimit_1);
                } finally {
                    if (e_7) throw e_7.error;
                }
            }
            this._mainunitId2 = id;
        } while (false);
        return id;
    }
    addTouchRMapObj() {
        var e_8, _a;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                var node = unit.node();
                node['tag2'] = unit.id();
                this.addTouchEventListener(node, (sender, type) => {
                    if (2 != type) return;
                    var tag = sender['tag2'];
                    this._menuVisible && this._run_Helper(['click_unit', tag]);
                });
            }
        } catch (e_8_1) {
            e_8 = {
                error: e_8_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_8) throw e_8.error;
            }
        }
    }
    setMenuVisible(visible) {
        var e_9, _a;
        super.setMenuVisible(visible);
        if (visible) {
            this.addTouchRMapObj();
            this.addLayer(Hall.LAYER.HallCommandLayer);
        } else {
            this.removeLayer(Hall.LAYER.HallCommandLayer);
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    unit.node().removeComponent(cc.Button);
                }
            } catch (e_9_1) {
                e_9 = {
                    error: e_9_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_9) throw e_9.error;
                }
            }
        }
    }
    setJoinBattle(min, max, enabled, disabled) {
        void 0 === enabled && (enabled = void 0);
        void 0 === disabled && (disabled = void 0);
        this._enterLimit = [min, max, enabled, disabled];
    }
    hideUnit(unit_id) {
        var e_10, _a;
        do {
            var idx = 0;
            try {
                for (var _b = ((e_10 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    if (unit.id() == unit_id) {
                        this._units.splice(idx, 1);
                        unit.node().destroy();
                        break;
                    }
                    idx++;
                }
            } catch (e_10_1) {
                e_10 = {
                    error: e_10_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_10) throw e_10.error;
                }
            }
        } while (false);
    }
    HallUnitRedraw(manager) {}
    headHide(id) {
        do {
            var key = String(id);
            var head = this._heads[key];
            delete this._heads[key];
            var node = head.node();
            if (this._skip) {
                node.destroy();
                break;
            }
            this.pause();
            node.runAction(
                cc.sequence(
                    cc.fadeOut(1),
                    cc.callFunc((sender) => {
                        sender.destroy();
                        this.resume();
                    }),
                ),
            );
        } while (false);
    }
    bottomTxt(txt, changePage, wepon, wait) {
        if (this._skip) return;
        var data = {
            txt: txt,
            changePage: changePage,
            wepon: wepon,
            wait: wait,
        };
        this.pause();
        data.func = this.resume.bind(this);
        var have = this.hasLayer(Hall.LAYER.MapInfoLayer);
        if (have) {
            var info = this.getLayer(Hall.LAYER.MapInfoLayer);
            info.setData(data);
        } else this.addLayer(Hall.LAYER.MapInfoLayer, data);
    }
    convertPos(x, y) {
        var size = this.node.getContentSize();
        y = 480 - y;
        var xRase = x / 1280;
        var yRase = y / 960;
        var x2 = size.width * xRase;
        var y2 = size.height * yRase;
        x2 -= size.width / 4;
        y2 -= size.height / 4;
        return cc.v2(x2, y2);
    }
    head(unit_id) {
        return this._heads[String(unit_id)];
    }
    showHead(id, x, y) {
        do {
            var key = String(id);
            if (this._heads && this._heads.hasOwnProperty(key)) {
                this._heads[key].setPos(x, y);
                break;
            }
            this._heads || (this._heads = {});
            this.pause();
            var url = 'Global/texture/Head/' + Model.instance().unitData(id, Config.UNIT_ATTR_NAME.FACE);
            this.loadByUrl(
                (data) => {
                    if (data.err) return;
                    var head = new Head(id, this._map.node, this, data.ret, x, y);
                    this.scriptPush(head);
                    this._heads[String(id)] = head;
                    var node = head.node();
                    if (this._skip) this.resume();
                    else {
                        node.opacity = 0;
                        node.runAction(cc.sequence(cc.fadeIn(1), cc.callFunc(this.resume.bind(this))));
                    }
                },
                url,
                cc.SpriteFrame,
            );
        } while (false);
        return null;
    }
    sectionName(sectionIdx, sectionName) {
        this.pause();
        this.addLayer(Hall.LAYER.SectionLayer, {
            idx: sectionIdx,
            name: sectionName,
            func: this.resume.bind(this),
        });
    }
    video(manager) {}
    choice(txt, id) {
        this.pause();
        -1 == id && (id = 0);
        var face = Model.instance().unitData(id, Config.UNIT_ATTR_NAME.FACE);
        this.addLayer(Instance.LAYER.ChooseLayer, {
            face: face,
            info: txt,
            fn: (idx) => {
                this.scriptPush(idx);
                this.resume();
            },
        });
        return null;
    }
    confirm(info) {
        this.pause();
        this.addLayer(Hall.LAYER.DialogueLayer, {
            txt: info,
            flag: 0,
        });
        this.addLayer(Instance.LAYER.MsgBox2, (sel) => {
            this.removeLayer(Hall.LAYER.DialogueLayer);
            this.scriptPush(sel);
            this.resume();
        });
        return null;
    }
    draw() {
        var e_11, _a;
        if (!this._isDraw) {
            this._isDraw = true;
            this._map.node.active = true;
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    unit.node().active = true;
                }
            } catch (e_11_1) {
                e_11 = {
                    error: e_11_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_11) throw e_11.error;
                }
            }
        }
    }
    say(info) {
        if (this._skip) return;
        if ('&' == info.charAt(0)) {
            this.pause();
            this.addLayer(Hall.LAYER.DialogueLayer, {
                txt: info,
                fn: () => {
                    this.resume();
                },
            });
        } else this.info(info);
    }
    unitAction(manager) {
        var params = manager.params();
        var id = params[0];
        var action = -1;
        params.length > 1 && (action = params[1]);
        var dir = -1;
        params.length > 2 && (dir = params[2]);
        var unit = this.unit(id);
        unit.setAction(action, dir);
    }
    _showHallUnit(unit_id, x, y, dir, action, func) {
        var r_avatar = Model.instance().unitData(unit_id, Config.UNIT_ATTR_NAME.R_AVATAR);
        this._loadFunitTexture(r_avatar, (res) => {
            var name = Unit.unitName(unit_id);
            var unit = new HallUnit(this._map.node, name, unit_id, cc.v2(x, y), res, this);
            unit.setAction(action, dir);
            this._units.push(unit);
            func(unit);
        });
    }
    showUnit(unit_id, x, y, dir, action) {
        void 0 === dir && (dir = 0);
        void 0 === action && (action = 0);
        this.pause();
        this._showHallUnit(unit_id, x, y, dir, action, (unit) => {
            this.scriptPush(unit);
            this.resume();
        });
        return null;
    }
    countPos(x, y) {
        var x1 = x - 50;
        var y1 = 50 - y;
        x = x1 * this._w;
        y = -x1 * this._h;
        x += y1 * this._w;
        y += y1 * this._h;
        return cc.v2(x + 2 * this._w, y);
    }
    unit(unit_id) {
        var e_12, _a;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (unit.id() == unit_id) return unit;
            }
        } catch (e_12_1) {
            e_12 = {
                error: e_12_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_12) throw e_12.error;
            }
        }
    }
    unitsMove(moves) {
        var e_13, _a;
        var count = 0;
        try {
            for (
                var moves_1 = __values(moves), moves_1_1 = moves_1.next();
                !moves_1_1.done;
                moves_1_1 = moves_1.next()
            ) {
                var move = moves_1_1.value;
                if (
                    this.unit(move[0])._move1(move[1], move[2], move[3], () => {
                        count--;
                        0 == count && this.resume();
                    })
                ) {
                    0 == count && this.pause();
                    count++;
                }
            }
        } catch (e_13_1) {
            e_13 = {
                error: e_13_1,
            };
        } finally {
            try {
                moves_1_1 && !moves_1_1.done && (_a = moves_1.return) && _a.call(moves_1);
            } finally {
                if (e_13) throw e_13.error;
            }
        }
    }
    _setBg2(sceneType, sceneIdx, func) {
        if (this._heads) {
            for (var key in this._heads) {
                var head = this._heads[key];
                head.node().destroy();
            }
            this._heads = null;
        }
        this.removeLayer(Hall.LAYER.MapInfoLayer);
        this._sceneType = sceneType;
        this._sceneIdx = sceneIdx;
        var index = sceneIdx;
        0 == sceneType
            ? (index = 1 + sceneIdx)
            : 1 == sceneType
              ? (index = 115)
              : 2 == sceneType && (index = sceneIdx + 41);
        var url = 'Global/texture/Mmap/Mmap_' + index + '-1';
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this._map.spriteFrame = new cc.SpriteFrame(data.ret);
                this._isDraw || (this._map.node.active = false);
                if (2 == sceneType) {
                    var url_1 = 'Global/data/Pmap/Pmap_' + sceneIdx;
                    this.loadByUrl(
                        (data1) => {
                            if (data1.err) return;
                            this._mapBlockInfo = data1.ret.json;
                            func();
                        },
                        url_1,
                        cc.JsonAsset,
                    );
                } else {
                    this._mapBlockInfo = null;
                    func();
                }
            },
            url,
            cc.Texture2D,
        );
    }
    loadBg(sceneType, sceneIdx) {
        this._isDraw = false;
        this.pause();
        this._setBg2(sceneType, sceneIdx, this.resume.bind(this));
    }
    mapBlock(x, y) {
        var ret = false;
        do {
            x -= 10;
            x < 0 && (x += 100);
            y -= 1;
            y < 0 && (y += 100);
            var key = String(y);
            if (!this._mapBlockInfo.hasOwnProperty(key)) break;
            var ary = this._mapBlockInfo[key];
            var idx = Math.floor(x / 10);
            var v = ary[idx];
            if (0 == v) break;
            idx = x % 10;
            if (0 == (v & (1 << idx))) break;
            ret = true;
        } while (false);
        return ret;
    }
    AStar(unit, decX, decY) {
        var e_14, _a, e_15, _b;
        var ret;
        do {
            var srcX = unit.x();
            var srcY = unit.y();
            var offset = [
                [0, -1],
                [1, 0],
                [0, 1],
                [-1, 0],
            ];
            var dis = {};
            var openList = [
                {
                    x: srcX,
                    y: srcY,
                    fnc: 0,
                },
            ];
            var result = [];
            var curX = void 0,
                curY = void 0;
            dis[srcX + '_' + srcY] = 1;
            var parent_func = void 0;
            var err = 1;
            while (openList.length > 0) {
                var node = openList.shift();
                curX = node.x;
                curY = node.y;
                parent_func = node.fnc;
                result.unshift({
                    x: curX,
                    y: curY,
                    parent: node.parent,
                });
                if (curX == decX && curY == decY) {
                    err = 0;
                    break;
                }
                var n = 0;
                try {
                    for (
                        var offset_1 = ((e_14 = void 0), __values(offset)), offset_1_1 = offset_1.next();
                        !offset_1_1.done;
                        offset_1_1 = offset_1.next()
                    ) {
                        var f = offset_1_1.value;
                        var x = curX + f[0];
                        var y = curY + f[1];
                        var k = x + '_' + y;
                        if (dis.hasOwnProperty(k)) continue;
                        dis[k] = 1;
                        if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) continue;
                        if (this.mapBlock(x, y)) continue;
                        var fnc = Math.floor((Math.abs(decX - x) + Math.abs(decY - y)) / 4);
                        openList.push({
                            x: x,
                            y: y,
                            fnc: parent_func + fnc,
                            parent: [curX, curY],
                        });
                        n++;
                    }
                } catch (e_14_1) {
                    e_14 = {
                        error: e_14_1,
                    };
                } finally {
                    try {
                        offset_1_1 && !offset_1_1.done && (_a = offset_1.return) && _a.call(offset_1);
                    } finally {
                        if (e_14) throw e_14.error;
                    }
                }
                if (n < 1) continue;
                openList.sort(function (a, b) {
                    return a.fnc - b.fnc;
                });
            }
            if (err) break;
            var data = {};
            try {
                for (
                    var result_1 = ((e_15 = void 0), __values(result)), result_1_1 = result_1.next();
                    !result_1_1.done;
                    result_1_1 = result_1.next()
                ) {
                    var r = result_1_1.value;
                    data[r.x + '_' + r.y] = r;
                }
            } catch (e_15_1) {
                e_15 = {
                    error: e_15_1,
                };
            } finally {
                try {
                    result_1_1 && !result_1_1.done && (_b = result_1.return) && _b.call(result_1);
                } finally {
                    if (e_15) throw e_15.error;
                }
            }
            ret = [];
            var cur = result[0];
            while (true) {
                ret.unshift(cc.v2(cur.x, cur.y));
                var parent = cur.parent;
                if (!parent) break;
                cur = data[parent[0] + '_' + parent[1]];
            }
        } while (false);
        return ret;
    }
    onBack() {
        return true;
    }
    _loadFunitTexture(idx, func) {
        idx *= 2;
        var idx1 = idx + 1;
        var idx2 = idx + 2;
        var url1 = 'Global/texture/Pmapobj/' + idx1;
        var url2 = 'Global/texture/Pmapobj/' + idx2;
        console.log(url1, 'url1');
        this.loadByUrl(
            (data1) => {
                if (data1.err) return;
                this.loadByUrl(
                    function (data2) {
                        if (data2.err) return;
                        func([data1.ret, data2.ret]);
                    },
                    url2,
                    cc.Texture2D,
                );
            },
            url1,
            cc.Texture2D,
        );
    }
    clsUnit() {
        var e_16, _a;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                unit.node().destroy();
            }
        } catch (e_16_1) {
            e_16 = {
                error: e_16_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_16) throw e_16.error;
            }
        }
        this._units = [];
    }
    @property(cc.Sprite)
    Map: any;
    @property(cc.JsonAsset)
    RRAnime: any;
}
export default HallLayer;
