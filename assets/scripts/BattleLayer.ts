import Instance from './Instance';
import StageLayer from './StageLayer';
import Tool from './Tool';
import Unit from './Unit';
import Battle from './Battle';
import BattleUnit from './BattleUnit';
import Model from './Model';
import * as ControlScript from './ControlScript';
import * as Config from './Config';
import * as RControlScript_1 from './RControlScript';
import * as Manager from './Manager';
import * as BattleConfg from './BattleConfg';
import UIFrame from './UIFrame';
import GLoger from './GLoger';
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
enum MEFF {
    SHOW_N = 0,
    FRAME_N = 1,
    DELAY = 2,
    FRAME_W = 3,
    FRAME_H = 4,
    SOUND = 5,
    FRAME = 6,
}
enum MEFF_FRAME {
    IDX = 0,
    DEPTH = 1,
    ALPHA = 2,
    X = 3,
    Y = 4,
    KEY = 5,
}
enum ROUND_FLAG {
    FRIEND = 1,
    ENEMY_NEAR = 2,
    ENEMY = 4,
}
enum BATTLE_FLAG {
    LOSE = 1,
    COLLOCATION = 2,
    TRAIN = 4,
}
async function script_loadGame(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    const data2 = data.data;
    const units11 = data2.units;
    let count = units11.length;
    const units = {};
    const units2 = Model.instance().units();
    for (const v of units2) {
        units[String(v.id())] = v;
    }
    for (const data_1 of units11) {
        const id = data_1.id;
        const unit2 = units.hasOwnProperty(String(id))
            ? units[String(id)]
            : Unit.createWithData(data_1.unit);
        const avatar = data_1.s_avatar;
        delegate._loadUnitRes(avatar, function (res) {
            const unit = BattleUnit.createWithData(unit2, delegate, data_1, res);
            delegate.pushUnit(unit);
            count--;
            count < 1 && helper.next();
        });
    }
    await helper.wait();
    delegate.startOper();
    delegate.loadBg2(data2.bgIndex, function () {
        helper.next();
    });
    await helper.wait();
    if (data2.hasOwnProperty('objects')) {
        const objects = data2.objects;
        const objects2 = {};
        for (const gate of objects) {
            const idx = gate[0];
            const x = gate[1];
            const y = gate[2];
            const terrain = gate[3];
            const key = x + '_' + y;
            const data9 = {
                idx: idx,
                x: x,
                y: y,
                terrain: terrain,
            };
            objects2[key] = data9;
            delegate._setObject(idx, x, y, function (node) {
                data9.node = node;
                helper.next();
            });
            await helper.wait();
        }
        delegate._objects = objects2;
    }
    if (data2.hasOwnProperty('special_units')) {
        const cur = delegate.curUnit();
        const units_1 = data2.special_units;
        for (const key in units_1) cur[key] = delegate.unit(units_1[key]);
    }
    delegate.draw();
    data.func && data.func();
}
async function winConProcess(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    delegate.cursorVisible(false);
    const data2 = data.data;
    delegate.addLayer(Battle.LAYER.WinConBoxLayer, {
        info: data2.txt,
        func: function () {
            helper.next();
        },
    });
    await helper.wait();
    if (data2.hasOwnProperty('rects')) {
        for (const rect of data2.rects) {
            delegate.hightLight2(rect[0], rect[1], rect[2], rect[3], function () {
                helper.next();
            });
            await helper.wait();
        }
    }
    delegate.cursorVisible(true);
}
const { ccclass, property } = cc._decorator;
@ccclass
class BattleLayer extends StageLayer {
    constructor() {
        super(...arguments);
        this.map = null;
        this.areas = [];
        this.partic = [];
        this.particImg = [];
        this.filterColor = null;
        this.heighLight = null;
        this.defMater = null;
        this.hpbars = [];
        this.chuan = null;
        this.chuan_atlas = null;
        this.BRAnime = null;
        this.qipao = null;
        this._round = 1;
        this._units = [];
        this._unitSet = {};
        this._unitLayout = {};
        this._curCamp = 0;
        this._startOper = false;
        this._noActionIndex = 0;
        this._nodePool = {};
        this._flag = 0;
        this._cur_unit = {};
        this.enableNotify = false;
    }
    curUnit() {
        return this._cur_unit;
    }
    getWinConditions() {
        return this._winConditions;
    }
    _unHandle() {
        if (this._handle) {
            this.unschedule(this._handle);
            this._handle = void 0;
        }
    }
    isCollocation() {
        return 0 != (this._flag & BATTLE_FLAG.COLLOCATION);
    }
    save(data) {
        var e_5, _a, e_6, _b;
        super.save(data);
        do {
            var name = Model.instance().stageName();
            var level = void 0;
            if (this._flag & BATTLE_FLAG.TRAIN) level = '训练';
            else {
                var lvs = ['休闲', '简单', '普通', '困难', '噩梦'];
                level = lvs[Model.instance().lv()];
            }
            var battleing = !this._isEnd;
            if (battleing) {
                var round = String(this._round);
                1 == round.length && (round = ' ' + round);
                name = level + ' - ' + name + ' - (第' + round + '回合)';
            } else name = level + ' - ' + name + ' - (战斗结束)';
            data.name = name;
            data.time = Math.floor(new Date().getTime() / 1e3);
            data.battle = battleing ? 1 : 2;
            if (!battleing) break;
            data.round = this._round;
            data.maxRound = this._maxRound;
            data.levelOffset = this._levelOffset;
            data.enemyMaster = this._enemyMaster;
            data.selfMaster = this._selfMaster;
            data.weatherType = this._weatherType;
            data.weather = this._weather;
            data.winConditions = this._winConditions;
            data.bgIndex = this._bgIndex;
            data.beginWeather = this._beginWeather;
            data.flag = this._flag;
            data.unitAverageLv = this._unitAverageLv;
            data.mineFirstIdx = this._mineFirstIdx;
            var units = [];
            var sets = new Set();
            var units3 = Model.instance().units();
            try {
                for (
                    var units3_1 = ((e_5 = void 0), __values(units3)), units3_1_1 = units3_1.next();
                    !units3_1_1.done;
                    units3_1_1 = units3_1.next()
                ) {
                    var r = units3_1_1.value;
                    sets.add(r.id());
                }
            } catch (e_5_1) {
                e_5 = {
                    error: e_5_1,
                };
            } finally {
                try {
                    units3_1_1 && !units3_1_1.done && (_a = units3_1.return) && _a.call(units3_1);
                } finally {
                    if (e_5) throw e_5.error;
                }
            }
            try {
                for (var _c = ((e_6 = void 0), __values(this._units)), _d = _c.next(); !_d.done; _d = _c.next()) {
                    var unit = _d.value;
                    var data2 = {};
                    if (!sets.has(unit.unit().id())) {
                        var data3 = {};
                        unit.unit().save(data3);
                        data2['unit'] = data3;
                    }
                    unit.save(data2);
                    units.push(data2);
                }
            } catch (e_6_1) {
                e_6 = {
                    error: e_6_1,
                };
            } finally {
                try {
                    _d && !_d.done && (_b = _c.return) && _b.call(_c);
                } finally {
                    if (e_6) throw e_6.error;
                }
            }
            data.units = units;
            if (this._objects) {
                var objects = [];
                for (var key in this._objects) {
                    var data_2 = this._objects[key];
                    objects.push([data_2.idx, data_2.x, data_2.y, data_2.terrain]);
                }
                data.objects = objects;
            }
            var units2 = {};
            for (var key in this._cur_unit) units2[key] = this._cur_unit[key].unit().id();
            Tool.len(units2) > 0 && (data.special_units = units2);
        } while (false);
    }
    loadGame(data) {
        super.loadGame(data);
        this._round = data.round;
        this._maxRound = data.maxRound;
        this._levelOffset = data.levelOffset;
        this._enemyMaster = data.enemyMaster;
        this._selfMaster = data.selfMaster;
        this._weatherType = data.weatherType;
        this.setWeather(data.weather);
        this._winConditions = data.winConditions;
        this._beginWeather = data.beginWeather;
        this._flag = data.flag;
        this._flag & BATTLE_FLAG.COLLOCATION && (this._flag &= ~BATTLE_FLAG.COLLOCATION);
        this._unitAverageLv = data.unitAverageLv;
        this._mineFirstIdx = data.mineFirstIdx;
        var helper2 = createCoroutine();
        script_loadGame(helper2);
        helper2.next({
            delegate: this,
            helper: helper2,
            data: data,
            func: this._loadOver.bind(this),
        });
    }
    resetCursorPos() {
        var unit = this.getFirstLiveUnit(Config.UNIT_TYPE.MINE);
        if (unit) {
            this._cursor.node.position = unit.node().position;
            this.centerCursor();
        }
    }
    _loadOver() {
        this.removeLayer(Battle.LAYER.BattleInitLayer);
        this.playBackgroundSound(this._soundIdx);
        this.resetCursorPos();
        this._execControlScript(true);
    }
    _loadOver2() {
        this.resetCursorPos();
        this._execControlScript(false);
    }
    mapW() {
        return this._mapW;
    }
    mapH() {
        return this._mapH;
    }
    releaseSelf() {
        var e_7, _a;
        super.releaseSelf();
        for (var key in this._nodePool) {
            var ary = this._nodePool[key];
            ary.clear();
        }
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var r = _c.value;
                r.unit().setExSkill(void 0);
                r.unit().clsSkillTemp();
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
    }
    isTrain() {
        return 0 != (this._flag & BATTLE_FLAG.TRAIN);
    }
    unitAvarageLv() {
        return this._unitAverageLv;
    }
    testGuangHuan(unit, idx, flag) {
        var ret;
        do {
            var data = Model.instance().getSkill(idx);
            if (!data.hasOwnProperty('hitarea')) break;
            var include_self = false;
            data.hasOwnProperty('include_self') && (include_self = data.include_self);
            var hitarea = data.hitarea;
            var ary = Model.instance().hitareaPoints(hitarea);
            var pos = unit.pos();
            var isMine = unit.isMine();
            for (var i = 0; i <= ary.length; i++) {
                var x = pos.x;
                var y = pos.y;
                if (0 == i) {
                    if (!include_self) continue;
                } else {
                    var p = ary[i - 1];
                    x += p[0];
                    y += p[1];
                }
                var c = this.searchUnitByPos(x, y, 1);
                if (!c) continue;
                if (0 != flag) {
                    var isMine2 = c.isMine();
                    1 & flag && (isMine2 = !isMine2);
                    if (isMine == isMine2) continue;
                }
                var v = c.unit().skill(idx);
                if (!v) continue;
                if (4 & flag) {
                    ret = {
                        v: v,
                        c: c,
                    };
                    break;
                }
                ret = v;
                break;
            }
        } while (false);
        return ret;
    }
    onCreate(data) {
        super.onCreate(data);
        if (data && data.hasOwnProperty('isTrain')) {
            data.isTrain && (this._flag |= BATTLE_FLAG.TRAIN);
            data = null;
        }
        this.isTrain() && (this._unitAverageLv = Model.instance().averageLv());
        this._controlPanel = this.seekNodeByName('control');
        this.addEventListener('CANCEL_TUOGUAN', () => {
            this._flag &= ~BATTLE_FLAG.COLLOCATION;
        });
        this.addEventListener('CHARACTER_CHANGE', (data) => {
            var c = data.c;
            if (data.flag & BattleConfg.NOTIFY_CHANGE_FLAG.POS)
                do {
                    if (!c.visible()) break;
                    var curPos = c.pos();
                    if (data.hasOwnProperty('old_pos')) {
                        var p = data.old_pos;
                        if (curPos.x == p.x && curPos.y == p.y) break;
                        var key = p.x + '_' + p.y;
                        delete this._unitLayout[key];
                    }
                    this._unitLayout[curPos.x + '_' + curPos.y] = c;
                } while (false);
            if (data.flag & BattleConfg.NOTIFY_CHANGE_FLAG.VISIBLE)
                do {
                    var key = c.x() + '_' + c.y();
                    if (c.visible()) this._unitLayout[key] = c;
                    else {
                        if (!this._unitLayout.hasOwnProperty(key)) break;
                        delete this._unitLayout[key];
                    }
                } while (false);
        });
        this.addEventListener('END_ROUND', () => {
            this.addLayer(Instance.LAYER.MsgBox4, {
                txt: '结束所有部队的命令吗？',
                fn: (val) => {
                    if (0 == (1 & val) && this._ctrlHelper) {
                        var helper = this._ctrlHelper;
                        this._ctrlHelper = void 0;
                        if (2 & val) {
                            this._flag |= BATTLE_FLAG.COLLOCATION;
                            this.addLayer(Battle.LAYER.TuoGuanLayer);
                        }
                        helper.next({
                            cmd: BattleConfg.CTRL_TYPE.END_ROUND,
                        });
                    }
                },
            });
        });
        var btn = this.seekCompByName(cc.Button, 'menu_button');
        this._menu_button = btn;
        this.setMenuVisible(false);
        this.addTouchEventListener(btn, (sender, type) => {
            if (2 != type) return;
            this.addLayer(Battle.LAYER.MenuLayer, {
                weather: this._weather,
                round: this._round,
                max_round: this._maxRound,
            });
        });
        this.addEventListener('CHANGE_MENU_STATE', (visible) => {
            this._menu_button.node.active = visible;
        });
        this._cursor = this.seekCompByName(cc.Sprite, 'cursor', this.map.node);
        this._cursor.node.zIndex = 1;
        this._scrollView = this.seekCompByName(cc.ScrollView, 'ScrollView');
        this._scrollView.inertia = false;
        var scrollViewEventHandler = new cc.Component.EventHandler();
        scrollViewEventHandler.target = this.node;
        scrollViewEventHandler.component = 'BattleLayer';
        scrollViewEventHandler.handler = 'scrolling';
        this._scrollView.scrollEvents.push(scrollViewEventHandler);
        this.addTouchEventListener(this.map, this._touchProcess.bind(this));
        this.addEventListener('WIN_CONDITION', () => {
            var helper2 = createCoroutine();
            winConProcess(helper2);
            helper2.next({
                delegate: this,
                helper: helper2,
                data: this.getWinConditions(),
                func: this._loadOver.bind(this),
            });
        });
        this.addEventListener('NOACTION_INDEX', () => {
            var e_8, _a;
            do {
                var units = [];
                try {
                    for (var _b = ((e_8 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var c_1 = _c.value;
                        if (c_1.type() != Config.UNIT_TYPE.MINE) continue;
                        if (!c_1.visible() || c_1.isDeath()) continue;
                        if (c_1.isAction()) continue;
                        units.push(c_1);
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
                if (units.length < 1) {
                    this.dispatchEvent('END_ROUND');
                    break;
                }
                var c = units[this._noActionIndex % units.length];
                this._cursor.node.position = c.finalPos();
                this.centerUnit(c);
                this._noActionIndex++;
            } while (false);
        });
        this.addEventListener('MINIMAP_INIT_OVER', () => {
            var e_9, _a;
            try {
                for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    if (!unit.isExist()) continue;
                    unit.notifyChange(BattleConfg.NOTIFY_CHANGE_FLAG.VISIBLE);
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
        });
        this.addEventListener('HIDE_SAY', () => {
            this._qipao && (this._qipao.active = false);
        });
        this.addEventListener('SHOW_SAY', (c) => {
            this.centerUnit(c, 0);
            var node;
            if (this._qipao) {
                node = this._qipao;
                this._qipao.active = true;
            } else {
                node = new cc.Node();
                node.parent = this.map.node;
                node.zIndex = 1e3;
                var sp2 = node.addComponent(cc.Sprite);
                sp2.trim = false;
                sp2.type = cc.Sprite.Type.SIMPLE;
                sp2.sizeMode = cc.Sprite.SizeMode.RAW;
                sp2.spriteFrame = this.qipao;
                this._qipao = node;
            }
            var p = c.node().position;
            p.x += 24;
            p.y += 24;
            node.position = p;
        });
        this.addEventListener('DONT_ADD_EQUIP_EXP', (data) => {
            var unit = data.unit;
            var lv = data.lv;
            var type = data.type;
            var names = ['武器', '护具'];
            this.notify(
                1,
                unit.name() +
                    '无法获得' +
                    names[type] +
                    '经验，等级需到' +
                    lv +
                    '级',
            );
        });
        this.addEventListener('WEATHER_CHANGE', (weather) => {
            var p1 = this.seekNodeByName('particle');
            switch (weather) {
                case BattleConfg.WEATHER.HAO_YU:
                    var p = p1.addComponent(cc.ParticleSystem);
                    p.file = this.partic[0];
                    p.spriteFrame = this.particImg[0];
                    break;
                case BattleConfg.WEATHER.XUE:
                    var p = p1.addComponent(cc.ParticleSystem);
                    p.file = this.partic[1];
                    p.spriteFrame = this.particImg[1];
                    break;
                default:
                    p1.removeComponent(cc.ParticleSystem);
            }
        });
        if (data) {
            this.addEventListener('BATTLE_INIT_START', () => {
                this.loadGame(data);
            });
            this.addLayer(Battle.LAYER.MiniMapLayer);
            this.addLayer(Battle.LAYER.NoticeInfoLayer);
            var flag = 0;
            data.flag & BATTLE_FLAG.TRAIN && (flag = 1);
            this.addLayer(Battle.LAYER.BattleInitLayer, flag);
        } else this._run_battleHelper(this._loadOver2.bind(this));
        this.cursorVisible(false);
    }
    waitCommand(helper) {
        this._ctrlHelper = helper;
    }
    addTerrainLayer(x2, y2) {
        this.addLayer(Battle.LAYER.TerrainInfoLayer, {
            idx: this.getBattleTerrain(x2, y2),
            node: this._cursor.node,
        });
    }
    testUnit(unit, target, flag) {
        void 0 === flag && (flag = 0);
        var ret = 0;
        var temp;
        if (1 & flag) {
            temp = this.enableNotify;
            this.enableNotify = false;
        }
        do {
            if (!unit.isExist() || unit.isHunLuan()) {
                ret = 1;
                break;
            }
            if (!unit.isInAttackRange(target) || !target.isExist()) {
                ret = 2;
                break;
            }
        } while (false);
        1 & flag && (this.enableNotify = temp);
        return ret;
    }
    _touchProcess(sender, type, touch) {
        if (1 == type) return;
        var x1, y1;
        var x2, y2;
        var double_title_size = Config.TITLE_SIZE << 1;
        var unit;
        if (0 == type || 2 == type) {
            var p = this._scrollView.content.convertToNodeSpaceAR(touch.getLocation());
            var x7 = p.x + this._mapW * Config.TITLE_SIZE;
            var y7 = p.y + this._mapH * Config.TITLE_SIZE;
            var x = Math.floor(x7 / double_title_size);
            var y = Math.floor(y7 / double_title_size);
            x1 = x;
            y1 = y;
            y = this._mapH - (y + 1);
            x2 = x;
            y2 = y;
            unit = this.searchUnitByPos(x, y, 1);
        }
        switch (type) {
            case 0:
                do {
                    this._cursor.node.position = cc.v3(
                        x1 * Config.TITLE_SIZE - (this._mapW * Config.TITLE_SIZE) / 2 + 24,
                        y1 * Config.TITLE_SIZE - (this._mapH * Config.TITLE_SIZE) / 2 + 24,
                    );
                    if (!this._menuVisible) break;
                    this.removeLayer(Battle.LAYER.BattleUnitInfoLayer);
                    this.removeLayer(Battle.LAYER.TerrainInfoLayer);
                    this._unHandle();
                    if (unit && !unit.isDeath()) {
                        this.addLayer(Battle.LAYER.BattleUnitInfoLayer, {
                            unit: unit,
                        });
                        this.scheduleOnce(
                            (this._handle = () => {
                                var e_10, _a;
                                this._handle = void 0;
                                var idx = 0;
                                var idx2;
                                var units2 = [];
                                try {
                                    for (
                                        var _b = ((e_10 = void 0), __values(this._units)), _c = _b.next();
                                        !_c.done;
                                        _c = _b.next()
                                    ) {
                                        var unit2 = _c.value;
                                        if (!unit2.visible() || unit2.isDeath()) continue;
                                        unit == unit2 && (idx2 = idx);
                                        units2.push(unit2);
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
                                this.addLayer(Instance.LAYER.UnitInfoLayer, {
                                    index: idx2,
                                    units: units2,
                                    flag: 1,
                                });
                            }),
                            1,
                        );
                        break;
                    }
                    this.scheduleOnce(
                        (this._handle = () => {
                            this._handle = void 0;
                            this.dispatchEvent('END_ROUND');
                        }),
                        1,
                    );
                } while (false);
                break;
            case 2:
                if (this._menuVisible && !this._handle) return;
                this._unHandle();
                this._scrollView.stopAutoScroll();
                if (this._ctrlHelper) {
                    var helper = this._ctrlHelper;
                    this._ctrlHelper = void 0;
                    unit
                        ? helper.next({
                              cmd: BattleConfg.CTRL_TYPE.SEL_UNIT,
                              unit: unit,
                          })
                        : helper.next({
                              cmd: BattleConfg.CTRL_TYPE.SEL_POINT,
                              pos: cc.v2(x2, y2),
                          });
                }
                break;
            case 3:
                this._unHandle();
        }
    }
    scrolling(arg0, arg1) {
        this.dispatchEvent('MAP_SCROLLING', arg0.content.position);
    }
    _center(x1, y1) {
        var x = x1 * Config.TITLE_SIZE * 2;
        var y = y1 * Config.TITLE_SIZE * 2;
        var size1 = this._scrollView.node.getContentSize();
        var size2 = this.map.node.getContentSize();
        size2.width *= 2;
        size2.height *= 2;
        x = size2.width / 2 - x;
        y -= size2.height / 2;
        var xx = (size2.width - size1.width) / 2;
        var yy = (size2.height - size1.height) / 2;
        x = Instance.range(x, -xx, xx);
        y = Instance.range(y, -yy, yy);
        var ps = cc.v3(x, y);
        this._scrollView.content.position = ps;
        this.dispatchEvent('MAP_SCROLLING', ps);
    }
    setPyManager(manager) {
        super.setPyManager(manager);
        manager.add_var('stage', this);
    }
    canEquip(id, item) {
        var c = this.unit(id);
        return c.unit().canEquip(item);
    }
    filterRectUnits(flag, x1, y1, x2, y2) {
        var e_11, _a;
        var ret = [];
        x2 = Math.min(this._mapW, x2);
        y2 = Math.min(this._mapH, y2);
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                var x = unit.x();
                if (!(x >= x1 && x <= x2)) continue;
                var y = unit.y();
                if (!(y >= y1 && y <= y2)) continue;
                if (!this._fliterUnit2(unit, flag)) continue;
                ret.push(unit.unit().id());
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
        return ret;
    }
    _fliterUnit2(unit, flag) {
        var ret = false;
        do {
            var flag2 = 1 << unit.type();
            if (0 == (flag & flag2)) break;
            if (16 & flag && unit.visible()) break;
            if (32 & flag && !unit.visible()) break;
            if (64 & flag && unit.hp_cur() > 0) break;
            if (128 & flag && unit.hp_cur() <= 0) break;
            if (256 & flag && unit.unit().isFamous()) break;
            if (512 & flag && !unit.unit().isFamous()) break;
            ret = true;
        } while (false);
        return ret;
    }
    filterUnits(flag) {
        var e_12, _a, e_13, _b;
        var ret = [];
        try {
            for (var _c = __values(this._units), _d = _c.next(); !_d.done; _d = _c.next()) {
                var unit = _d.value;
                if (!this._fliterUnit2(unit, flag)) continue;
                ret.push(unit);
            }
        } catch (e_12_1) {
            e_12 = {
                error: e_12_1,
            };
        } finally {
            try {
                _d && !_d.done && (_a = _c.return) && _a.call(_c);
            } finally {
                if (e_12) throw e_12.error;
            }
        }
        ret.sort(function (a, b) {
            var t1 = a.type();
            var t2 = b.type();
            if (t1 != t2) return t1 - t2;
            return a.index() - b.index();
        });
        if (1024 & flag) return ret;
        var ret2 = [];
        try {
            for (var ret_1 = __values(ret), ret_1_1 = ret_1.next(); !ret_1_1.done; ret_1_1 = ret_1.next()) {
                var v = ret_1_1.value;
                ret2.push(v.unit().id());
            }
        } catch (e_13_1) {
            e_13 = {
                error: e_13_1,
            };
        } finally {
            try {
                ret_1_1 && !ret_1_1.done && (_b = ret_1.return) && _b.call(ret_1);
            } finally {
                if (e_13) throw e_13.error;
            }
        }
        return ret2;
    }
    specialUnitId(idx) {
        var ret = -1;
        do {
            var c = this._cur_unit[String(idx - 1024)];
            ret = c.unit().id();
        } while (false);
        return ret;
    }
    isInRect(id, x1, y1, x2, y2) {
        var e_14, _a;
        var ret = false;
        do {
            if (id < 1024) {
                var c = this.unit(id);
                if (!c) break;
                if (!c.visible()) break;
                var p = c.pos();
                var x = p.x;
                var y = p.y;
                ret = x1 <= x && x <= x2 && y1 <= y && y <= y2;
                break;
            }
            var cs = [];
            try {
                for (var _b = ((e_14 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var u = _c.value;
                    var x = u.x();
                    var y = u.y();
                    x >= x1 && x <= x2 && y >= y1 && y <= y2 && cs.push(u);
                }
            } catch (e_14_1) {
                e_14 = {
                    error: e_14_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_14) throw e_14.error;
                }
            }
            this._filterUnit(cs, id) && (ret = true);
        } while (false);
        return ret;
    }
    unitByIdx(idx) {
        return this._units[idx];
    }
    idxToId(idx) {
        var ret = -1;
        do {
            var c = this._units[this._mineFirstIdx + idx];
            if (!c) break;
            if (c.type() != Config.UNIT_TYPE.MINE) break;
            ret = c.unit().id();
        } while (false);
        return ret;
    }
    isInPos(unit_id, x, y) {
        var ret = false;
        var unit = this.searchUnitByPos(x, y, 0);
        unit && this._filterUnit([unit], unit_id) && (ret = true);
        return ret;
    }
    countDir(id1, id2) {
        var ret = -1;
        do {
            var unit1 = this.unit(id1);
            if (!unit1) break;
            var unit2 = this.unit(id2);
            if (!unit2) break;
            ret = unit1.countDir(unit2);
        } while (false);
        return ret;
    }
    filterUnit(flag) {
        var e_15, _a;
        var ret = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var c = _c.value;
                var t = 1 << c.type(true);
                if (0 == (flag & t)) continue;
                if (16 & flag && c.isDeath()) continue;
                if (32 & flag && !c.visible()) continue;
                if (64 & flag && c.unit().isFamous()) continue;
                if (128 & flag && !c.unit().isFamous()) continue;
                if (256 & flag && !c.isDeath()) continue;
                if (512 & flag && c.visible()) continue;
                ret.push(c.unit().id());
            }
        } catch (e_15_1) {
            e_15 = {
                error: e_15_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_15) throw e_15.error;
            }
        }
        return ret;
    }
    attackAction(id1, id2, flag) {
        void 0 === flag && (flag = 0);
        do {
            var src = this.unit(id1);
            if (!src || src.isDeath() || !src.visible()) break;
            var dsc = this.unit(id2);
            if (!dsc || dsc.isDeath() || !dsc.visible()) break;
            this.pause();
            var helper = createCoroutine();
            ControlScript.playAtkAnime(helper);
            helper.next({
                delegate: this,
                unit: src,
                target: dsc,
                helper: helper,
                flag: flag,
                func: this.resume.bind(this),
            });
        } while (false);
    }
    maxRound() {
        return this._maxRound;
    }
    setMaxRound(round) {
        this._maxRound = round;
    }
    _setObject(idx, x, y, func) {
        var node = new cc.Node();
        node.parent = this.map.node;
        node.position = cc.v3(this._countPos(x, y));
        if (idx < 3) {
            node.setContentSize(cc.size(Config.TITLE_SIZE, Config.TITLE_SIZE));
            var ary = ['huo', 'chuan', 'huo_chuan'];
            this.loadByUrl(
                function (data1) {
                    if (data1.err) return;
                    UIFrame.CreateAnime2(node, data1.ret, 48, 8, 2);
                    func(node);
                },
                'Global/texture/Mark/' + ary[idx],
                cc.Texture2D,
            );
        } else if (idx > 3) {
            node.setContentSize(cc.size(3 * Config.TITLE_SIZE, 3 * Config.TITLE_SIZE));
            idx -= 4;
            idx = 2 * idx + 1;
            var url = 'Global/texture/Gate/Gate_' + idx + '-1';
            this.loadByUrl(
                function (data) {
                    if (data.err) return;
                    var sp2 = node.addComponent(cc.Sprite);
                    sp2.trim = false;
                    sp2.type = cc.Sprite.Type.SIMPLE;
                    sp2.sizeMode = cc.Sprite.SizeMode.RAW;
                    sp2.spriteFrame = data.ret;
                    func(node);
                },
                url,
                cc.SpriteFrame,
            );
        }
    }
    setFire(visible, x, y) {
        this.setObject2(0, visible, Config.TERRAIN.HUO, x, y, true);
    }
    setFires(visible, fires) {
        var e_16, _a;
        try {
            for (
                var fires_1 = __values(fires), fires_1_1 = fires_1.next();
                !fires_1_1.done;
                fires_1_1 = fires_1.next()
            ) {
                var fire = fires_1_1.value;
                this.setObject2(0, visible, Config.TERRAIN.HUO, fire[0], fire[1], true);
            }
        } catch (e_16_1) {
            e_16 = {
                error: e_16_1,
            };
        } finally {
            try {
                fires_1_1 && !fires_1_1.done && (_a = fires_1.return) && _a.call(fires_1);
            } finally {
                if (e_16) throw e_16.error;
            }
        }
    }
    setObject2(idx, isAdd, terrain, x, y, playEffect) {
        void 0 === playEffect && (playEffect = false);
        var _loop_3 = () => {
            var key = x + '_' + y;
            if (idx < 4) {
                if (this_1._objects && this_1._objects.hasOwnProperty(key)) {
                    var gate = this_1._objects[key];
                    var node = gate.node;
                    node.destroy();
                    delete this_1._objects[key];
                }
                if (!isAdd) return 'break';
                var data_3 = {
                    idx: idx,
                    x: x,
                    y: y,
                    terrain: terrain,
                };
                this_1._objects || (this_1._objects = {});
                this_1._objects[key] = data_3;
                this_1.pause();
                this_1._setObject(idx, x, y, (node) => {
                    data_3.node = node;
                    do {
                        if (!this._isDraw) {
                            this.resume();
                            break;
                        }
                        this._center(x, y);
                        !playEffect || (0 != idx && 2 != idx) || this.playSoundEffect(Config.SOUND_INDEX.QI_HUO);
                        this.scheduleOnce(this.resume.bind(this), 1);
                    } while (false);
                });
                return 'break';
            }
            if (!isAdd) {
                if (this_1._objects && this_1._objects.hasOwnProperty(key)) {
                    var lastGate = this_1._objects[key];
                    var ret = false;
                    var node_1 = lastGate.node;
                    do {
                        if (!this_1._isDraw) break;
                        this_1._center(x, y);
                        this_1.pause();
                        cc.tween(node_1)
                            .delay(1)
                            .call(() => {
                                this.playSoundEffect(Config.SOUND_INDEX.MEN_KAIGUAN);
                            })
                            .delay(1.5)
                            .call(function () {
                                node_1.opacity = 0;
                            })
                            .delay(1)
                            .call((sender) => {
                                sender.destroy();
                                delete this._objects[key];
                                this.resume();
                            })
                            .start();
                        ret = true;
                    } while (false);
                    if (!ret) {
                        node_1.destroy();
                        delete this_1._objects[key];
                    }
                }
                return 'break';
            }
            this_1._objects || (this_1._objects = {});
            var data = {
                idx: idx,
                x: x,
                y: y,
                terrain: terrain,
            };
            this_1._objects[key] = data;
            this_1.pause();
            this_1._setObject(idx, x, y, (node) => {
                data.node = node;
                var ret = false;
                do {
                    if (!this._isDraw) break;
                    this._center(x, y);
                    node.opacity = 0;
                    cc.tween(node)
                        .delay(1)
                        .call((sender) => {
                            playEffect && this.playSoundEffect(Config.SOUND_INDEX.MEN_KAIGUAN);
                        })
                        .delay(1.5)
                        .call(function (sender) {
                            sender.opacity = 255;
                        })
                        .delay(1)
                        .call(() => {
                            this.resume();
                        })
                        .start();
                    ret = true;
                } while (false);
                ret || this.resume();
            });
        };
        var this_1 = this;
        do {
            var state_1 = _loop_3();
            if ('break' === state_1) break;
        } while (false);
    }
    setObject(visible, terrain, type, x, y) {
        if (type < 3) {
            var ary = [Config.TERRAIN.HUO, Config.TERRAIN.CHUAN, Config.TERRAIN.HUO];
            terrain = ary[type];
        }
        this.setObject2(type, visible, terrain, x, y, true);
    }
    setObjects(isAdd, terrain, infos) {
        var e_17, _a;
        var first = true;
        try {
            for (
                var infos_1 = __values(infos), infos_1_1 = infos_1.next();
                !infos_1_1.done;
                infos_1_1 = infos_1.next()
            ) {
                var v = infos_1_1.value;
                this.setObject2(v[0], isAdd, terrain, v[1], v[2], first);
                first && (first = false);
            }
        } catch (e_17_1) {
            e_17 = {
                error: e_17_1,
            };
        } finally {
            try {
                infos_1_1 && !infos_1_1.done && (_a = infos_1.return) && _a.call(infos_1);
            } finally {
                if (e_17) throw e_17.error;
            }
        }
    }
    setTerrainSprite(sp, x, y) {
        var ret;
        var find = false;
        do {
            var key = x + '_' + y;
            if (this._objects && this._objects.hasOwnProperty(key)) {
                var data = this._objects[key];
                if (data.idx < 4) break;
                var node = data.node;
                var sp2 = node.getComponent(cc.Sprite);
                var t = sp2.spriteFrame;
                var rect = t.getRect();
                rect.x += Config.TITLE_SIZE;
                rect.y += Config.TITLE_SIZE;
                rect.width = Config.TITLE_SIZE;
                rect.height = Config.TITLE_SIZE;
                ret = new cc.SpriteFrame(
                    t.getTexture(),
                    rect,
                    t.isRotated(),
                    t.getOffset(),
                    cc.size(Config.TITLE_SIZE, Config.TITLE_SIZE),
                );
                find = true;
                break;
            }
            ret = new cc.SpriteFrame(
                this.map.spriteFrame.getTexture(),
                cc.rect(48 * x, 48 * y, 48, 48),
                false,
                cc.v2(0, 0),
                cc.size(48, 48),
            );
        } while (false);
        sp.spriteFrame = ret;
        do {
            if (!this._objects || find) break;
            for (var i = 0; i < 3; i++) {
                var key = x + '_' + y;
                if (!this._objects.hasOwnProperty(key)) continue;
                var node1 = new cc.Node();
                node1.parent = sp.node;
                node1.setContentSize(sp.node.getContentSize());
                var sp1 = node1.addComponent(cc.Sprite);
                sp1.sizeMode = cc.Sprite.SizeMode.CUSTOM;
                sp1.trim = false;
                var node2 = this._objects[key].node;
                var sp2 = node2.getComponent(cc.Sprite);
                sp1.spriteFrame = sp2.spriteFrame;
            }
        } while (false);
        return ret;
    }
    hightLight2(x, y, x2, y2, func) {
        var content = new cc.Node();
        content.parent = this.map.node;
        content.setAnchorPoint(cc.v2(0, 1));
        var p = this._countPos(x, y);
        var half = Config.TITLE_SIZE / 2;
        p.x -= half;
        p.y += half;
        content.position = cc.v3(p);
        var w1 = Math.min(this._mapW, x2 - x + 1);
        var h1 = Math.min(this._mapH, y2 - y + 1);
        var w = w1 * Config.TITLE_SIZE;
        var h = h1 * Config.TITLE_SIZE;
        content.setContentSize(w, h);
        var sp = content.addComponent(cc.Sprite);
        sp.type = cc.Sprite.Type.SLICED;
        sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = this.areas[BattleConfg.HITAREA_INDEX.RED];
        this._center(x + Math.floor(w1 / 2), y + Math.floor(h1 / 2));
        this.dispatchEvent('BATTLE_HIGHT_LIGHT', {
            x: p.x,
            y: p.y,
            w: w,
            h: h,
        });
        var tween = cc.tween(content);
        for (var i = 0; i < 4; i++) {
            tween.delay(0.3);
            tween.hide();
            tween.delay(0.3);
            tween.show();
        }
        tween
            .call(function (sender) {
                sender.destroy();
                func();
            })
            .start();
    }
    heightLight(x, y, x2, y2) {
        this.pause();
        this.hightLight2(x, y, x2, y2, () => {
            this.resume();
        });
    }
    choice(txt, id) {
        this.pause();
        this.choiceBox2(txt, id, (idx) => {
            this.scriptPush(idx);
            this.resume();
        });
        return null;
    }
    choiceBox2(txt, id, func) {
        -1 == id && (id = 0);
        var face = Model.instance().unitData(id, Config.UNIT_ATTR_NAME.FACE);
        this.addLayer(Instance.LAYER.ChooseLayer, {
            face: face,
            info: txt,
            fn: function (idx) {
                func(idx);
            },
        });
    }
    retreatConfirm() {}
    msgBox2(info, func) {
        this.addLayer(Instance.LAYER.MsgBox, {
            fn: function (v) {
                func(v);
            },
        });
    }
    mapSprite() {
        return this.map;
    }
    beginWeather() {
        return this._beginWeather;
    }
    setCurCamp(idx) {
        this._curCamp = idx;
    }
    curCamp() {
        return this._curCamp;
    }
    hasNotActionAIUnit(type) {
        var e_18, _a;
        var ret = false;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (unit.type() != type) continue;
                if (!unit.isExist()) continue;
                if (unit.isAction()) continue;
                ret = true;
                break;
            }
        } catch (e_18_1) {
            e_18 = {
                error: e_18_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_18) throw e_18.error;
            }
        }
        return ret;
    }
    nextNotOperUnit(type) {
        var e_19, _a;
        var ret = false;
        do {
            if (this.isCollocation()) break;
            if (type != Config.UNIT_TYPE.MINE) break;
            try {
                for (var _b = ((e_19 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var unit = _c.value;
                    if (!unit.control()) continue;
                    if (unit.isDeath() || !unit.visible()) continue;
                    if (unit.isAction()) continue;
                    ret = true;
                    break;
                }
            } catch (e_19_1) {
                e_19 = {
                    error: e_19_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_19) throw e_19.error;
                }
            }
        } while (false);
        return ret;
    }
    _process(unit) {
        var data1 = {
            unit: unit,
        };
        do {
            var data = this.canMovePoints(unit);
            data1.psHash = data.psHash;
            var arys = data.psAry;
            data1.psAry = arys;
            data1.tileds = this._showMoveArea(unit, arys);
            this._ref_hit_area(unit, data1.tileds);
        } while (false);
        return data1;
    }
    _ref_hit_area(unit, tileds2) {
        var e_20, _a;
        var tileds = this._showHitArea(unit.pos(), unit.hitareaIdx(), false, true);
        try {
            for (
                var tileds_1 = __values(tileds), tileds_1_1 = tileds_1.next();
                !tileds_1_1.done;
                tileds_1_1 = tileds_1.next()
            ) {
                var tiled = tileds_1_1.value;
                tileds2.push(tiled);
            }
        } catch (e_20_1) {
            e_20 = {
                error: e_20_1,
            };
        } finally {
            try {
                tileds_1_1 && !tileds_1_1.done && (_a = tileds_1.return) && _a.call(tileds_1);
            } finally {
                if (e_20) throw e_20.error;
            }
        }
    }
    _contains(p) {
        var size1 = this._scrollView.node.getContentSize();
        var x = p.x + size1.width / 2;
        var y = p.y + size1.height / 2;
        var offset = [0, 0, 0, 0];
        var flag = 0;
        if (x - 48 < 96) {
            flag |= 1;
            offset[0] = 96 - (x - 48);
        } else if (x + 48 > size1.width - 96) {
            flag |= 2;
            offset[1] = x + 48 - (size1.width - 96);
        }
        if (y - 48 < 96) {
            flag |= 4;
            offset[2] = 96 - (y - 48);
        } else if (y + 48 > size1.height - 96) {
            flag |= 8;
            offset[3] = y + 48 - (size1.height - 96);
        }
        if (0 != flag) {
            var size2 = this._scrollView.content.getContentSize();
            var content_pos = this._scrollView.content.position;
            if (3 & flag) {
                var w = (size2.width - size1.width) / 2;
                if (1 & flag) {
                    content_pos.x += offset[0];
                    content_pos.x = Math.min(content_pos.x, w);
                } else if (2 & flag) {
                    content_pos.x -= offset[1];
                    content_pos.x = Math.max(content_pos.x, -w);
                }
            }
            if (12 & flag) {
                var h = (size2.height - size1.height) / 2;
                if (4 & flag) {
                    content_pos.y += offset[2];
                    content_pos.y = Math.min(content_pos.y, h);
                } else if (8 & flag) {
                    content_pos.y -= offset[3];
                    content_pos.y = Math.max(content_pos.y, -h);
                }
            }
            this._scrollView.content.position = content_pos;
            this.dispatchEvent('MAP_SCROLLING', content_pos);
        }
    }
    centerCursor() {
        var p = this.convertToWorldSpaceAR(this._cursor.node);
        this._contains(p);
    }
    centerUnit(unit, flag) {
        void 0 === flag && (flag = 0);
        if (!unit) return;
        if (1 & flag) {
            var p = unit.pos();
            this._center(p.x, p.y);
        } else this._contains(this.convertToWorldSpaceAR(unit.node()));
    }
    cursorVisible(visible) {
        this._cursor.node.active = visible;
        this._controlPanel.active = !visible;
    }
    s_AISelAttackTarget(p, func) {
        this.scheduleOnce(() => {
            var c = this.searchUnitByPos(p.x, p.y, 1);
            func(c);
        }, 0.3);
    }
    s_AISortUnit(type) {
        var e_21, _a, e_22, _b, e_23, _c, e_24, _d, e_25, _e;
        var rets = [];
        try {
            for (var _f = __values(this._units), _g = _f.next(); !_g.done; _g = _f.next()) {
                var unit = _g.value;
                if (!unit.isExist()) continue;
                if (unit.isAction()) continue;
                if (unit.type() != type) continue;
                rets.push(unit);
            }
        } catch (e_21_1) {
            e_21 = {
                error: e_21_1,
            };
        } finally {
            try {
                _g && !_g.done && (_a = _f.return) && _a.call(_f);
            } finally {
                if (e_21) throw e_21.error;
            }
        }
        var cs = [];
        try {
            for (var rets_1 = __values(rets), rets_1_1 = rets_1.next(); !rets_1_1.done; rets_1_1 = rets_1.next()) {
                var unit = rets_1_1.value;
                var info = {
                    c: unit,
                    v: 0,
                };
                cs.push(info);
                do {
                    var p = unit.pos();
                    var val = Model.instance().terrainResume(this.getBattleTerrain(p.x, p.y));
                    if (val.hp > 0) {
                        info.v = 0;
                        break;
                    }
                    if (unit.isCanXue()) {
                        info.v = 1;
                        break;
                    }
                    if (unit.unit().armType() == Config.ARM_TYPE.WEN_GUAN) {
                        info.v = unit.unit().magicFlag() & Config.MAGIC_FLAG.ATTACK ? 2 : 5;
                        break;
                    }
                    info.v = unit.unit().hitarea() <= Config.ATTACK_RANGE.BU_BING ? 4 : 3;
                } while (false);
                unit.isHunLuan() && (info.v += 6);
                unit.isMaBi() && (info.v += 5);
                if (!(unit.unit().magicFlag() & Config.MAGIC_FLAG.RESUME_HP)) continue;
                var magics = unit.unit().magics();
                if (magics.length > 0)
                    try {
                        for (
                            var magics_1 = ((e_23 = void 0), __values(magics)), magics_1_1 = magics_1.next();
                            !magics_1_1.done;
                            magics_1_1 = magics_1.next()
                        ) {
                            var magic = magics_1_1.value;
                            var belong_class = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.BELONG_CLASS);
                            if (belong_class != Config.MAGIC_CLASS.HUIXUE) continue;
                            var hitarea = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.HITAREA);
                            var targets = this.filterHitAreaUnit(unit, hitarea, 1);
                            if (!targets || targets.length < 1) continue;
                            var find = false;
                            try {
                                for (
                                    var targets_1 = ((e_24 = void 0), __values(targets)),
                                        targets_1_1 = targets_1.next();
                                    !targets_1_1.done;
                                    targets_1_1 = targets_1.next()
                                ) {
                                    var target = targets_1_1.value;
                                    if (target.isCanXue()) {
                                        find = true;
                                        break;
                                    }
                                }
                            } catch (e_24_1) {
                                e_24 = {
                                    error: e_24_1,
                                };
                            } finally {
                                try {
                                    targets_1_1 && !targets_1_1.done && (_d = targets_1.return) && _d.call(targets_1);
                                } finally {
                                    if (e_24) throw e_24.error;
                                }
                            }
                            if (find) {
                                info.v = -1;
                                break;
                            }
                        }
                    } catch (e_23_1) {
                        e_23 = {
                            error: e_23_1,
                        };
                    } finally {
                        try {
                            magics_1_1 && !magics_1_1.done && (_c = magics_1.return) && _c.call(magics_1);
                        } finally {
                            if (e_23) throw e_23.error;
                        }
                    }
            }
        } catch (e_22_1) {
            e_22 = {
                error: e_22_1,
            };
        } finally {
            try {
                rets_1_1 && !rets_1_1.done && (_b = rets_1.return) && _b.call(rets_1);
            } finally {
                if (e_22) throw e_22.error;
            }
        }
        cs.sort(function (a, b) {
            var v1 = a.v;
            var v2 = b.v;
            if (v1 != v2) return v1 - v2;
            var c1 = a.c;
            var c2 = b.c;
            return c2.def() - c1.def();
        });
        var rets2 = [];
        try {
            for (var cs_1 = __values(cs), cs_1_1 = cs_1.next(); !cs_1_1.done; cs_1_1 = cs_1.next()) {
                var c3 = cs_1_1.value;
                rets2.push(c3.c);
            }
        } catch (e_25_1) {
            e_25 = {
                error: e_25_1,
            };
        } finally {
            try {
                cs_1_1 && !cs_1_1.done && (_e = cs_1.return) && _e.call(cs_1);
            } finally {
                if (e_25) throw e_25.error;
            }
        }
        return rets2;
    }
    unitMove(unit, pos, psAry, func) {
        var e_26, _a;
        var ret = 0;
        do {
            var list = [];
            var dscX = pos.x;
            var dscY = pos.y;
            var parent = void 0;
            var ps3 = {};
            try {
                for (
                    var psAry_1 = ((e_26 = void 0), __values(psAry)), psAry_1_1 = psAry_1.next();
                    !psAry_1_1.done;
                    psAry_1_1 = psAry_1.next()
                ) {
                    var p_1 = psAry_1_1.value;
                    var x = p_1.x;
                    var y = p_1.y;
                    var key = x + '_' + y;
                    ps3[key] = p_1.parent;
                    if (x == dscX && y == dscY) {
                        list.push(cc.v2(x, y));
                        parent = p_1.parent;
                    }
                }
            } catch (e_26_1) {
                e_26 = {
                    error: e_26_1,
                };
            } finally {
                try {
                    psAry_1_1 && !psAry_1_1.done && (_a = psAry_1.return) && _a.call(psAry_1);
                } finally {
                    if (e_26) throw e_26.error;
                }
            }
            var p = unit.pos();
            var srcX = p.x;
            var srcY = p.y;
            while (true) {
                var x = parent[0];
                var y = parent[1];
                list.unshift(cc.v2(x, y));
                if (x == srcX && y == srcY) break;
                parent = ps3[x + '_' + y];
            }
            ret = list.length;
            unit.move2(list, func);
        } while (false);
        return ret;
    }
    sel_command(c, func) {
        var flag;
        this.checkCanAttack(c) && (flag |= 1);
        this.checkCanMagick(c) && (flag |= 2);
        this.checkCanUsePro(c) && (flag |= 4);
        this.checkCanSwap(c) && (flag |= 8);
        this.checkCanSiege(c) && (flag |= 16);
        this.addLayer(Battle.LAYER.CommandLayer, {
            func: function (c) {
                func(c);
            },
            flag: flag,
            c: c,
        });
    }
    getCanAttackMeUnits(target) {
        var e_27, _a;
        var flag = 160;
        target.isMine() ? (flag |= 12) : (flag |= 3);
        var ids = this.filterUnits(flag);
        var rets = [];
        try {
            for (var ids_1 = __values(ids), ids_1_1 = ids_1.next(); !ids_1_1.done; ids_1_1 = ids_1.next()) {
                var id = ids_1_1.value;
                var r = this.unit(id);
                if (r.isHunLuan()) continue;
                if (!r.isInAttackRange(target)) continue;
                rets.push(r);
            }
        } catch (e_27_1) {
            e_27 = {
                error: e_27_1,
            };
        } finally {
            try {
                ids_1_1 && !ids_1_1.done && (_a = ids_1.return) && _a.call(ids_1);
            } finally {
                if (e_27) throw e_27.error;
            }
        }
        return rets;
    }
    getTCDKUnits(unit, target) {
        var e_28, _a;
        var temp = this.enableNotify;
        this.enableNotify = false;
        var ret = [];
        do {
            if (!target.isExist()) break;
            var units = this.getCanAttackMeUnits(target);
            if (units.length < 1) break;
            try {
                for (
                    var units_2 = ((e_28 = void 0), __values(units)), units_2_1 = units_2.next();
                    !units_2_1.done;
                    units_2_1 = units_2.next()
                ) {
                    var r = units_2_1.value;
                    var v = r.unit().skill(Config.SKILL_TYPE.TCDK);
                    if (!v) continue;
                    var temp_1 = 0;
                    v.hasOwnProperty('temp') && (temp_1 = v.temp);
                    if (temp_1 > v.v) continue;
                    if (r == unit) continue;
                    ret.push(r);
                }
            } catch (e_28_1) {
                e_28 = {
                    error: e_28_1,
                };
            } finally {
                try {
                    units_2_1 && !units_2_1.done && (_a = units_2.return) && _a.call(units_2);
                } finally {
                    if (e_28) throw e_28.error;
                }
            }
        } while (false);
        this.enableNotify = temp;
        return ret;
    }
    _countMagicValue(magicIdx, src, target, charinfo) {
        var e_29, _a;
        var value = 0;
        var exstr = 'magic_' + src.unit().id() + '_' + target.unit().id() + '_' + magicIdx;
        if (charinfo.hasOwnProperty(exstr)) value = charinfo[exstr];
        else {
            var magicType = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TYPE);
            var harm7 = void 0;
            switch (magicType) {
                case Config.MAGIC_TYPE.GONG_HUO:
                case Config.MAGIC_TYPE.GONG_SHUI:
                case Config.MAGIC_TYPE.GONG_DI:
                case Config.MAGIC_TYPE.GONG_FENG:
                case Config.MAGIC_TYPE.LEI_JI:
                    if (target.hp_cur() < 1) break;
                    var rate = src.count_magic_hitRate(target, magicIdx);
                    harm7 = src.count_magicHarm(magicIdx, target);
                    harm7 = Instance.range(harm7, 1, target.hp_cur());
                    value = harm7 >= target.hp_cur() ? 100 : (100 * harm7) / target.hp();
                    100 != rate && (value = (value * rate) / 100);
                    break;
                case Config.MAGIC_TYPE.XISHOU_MP:
                    if (!src.isCanLan()) break;
                    if (target.mp_cur() < 1) break;
                    var rate = src.count_magic_hitRate(target, magicIdx);
                    harm7 = src.count_magicHarm(magicIdx, target);
                    harm7 = Instance.range(harm7, 1, src.mp_cur());
                    value = (100 * harm7) / target.mp();
                    value += (100 * harm7) / src.mp();
                    value = (value * rate) / 100;
                    break;
                case Config.MAGIC_TYPE.XI_XUE:
                    if (target.hp_cur() < 1) break;
                    var rate = src.count_magic_hitRate(target, magicIdx);
                    harm7 = Math.abs(src.count_magicHarm(magicIdx, target));
                    harm7 = Instance.range(harm7, 1, target.hp_cur());
                    value = harm7 >= target.hp_cur() ? 100 : (100 * harm7) / target.hp();
                    var addHpCur = Math.min(harm7, src.hp() - src.hp_cur());
                    value += (100 * addHpCur) / src.hp();
                    value = (value * rate) / 100;
                    break;
                case Config.MAGIC_TYPE.NENGLI_XJ:
                case Config.MAGIC_TYPE.MABI:
                case Config.MAGIC_TYPE.SHUAIQI:
                case Config.MAGIC_TYPE.FENGZHOU:
                case Config.MAGIC_TYPE.ZHONGDU:
                case Config.MAGIC_TYPE.HUNLUAN:
                case Config.MAGIC_TYPE.FANGYU_XJ:
                case Config.MAGIC_TYPE.QIANGXING:
                case Config.MAGIC_TYPE.MEIHUO:
                case Config.MAGIC_TYPE.HUIGUI:
                case Config.MAGIC_TYPE.JUEXING:
                    var states = [];
                    switch (magicType) {
                        case Config.MAGIC_TYPE.JUEXING:
                            for (
                                var i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                                i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                                i++
                            )
                                states.push({
                                    state: i,
                                    remove: true,
                                });
                            break;
                        case Config.MAGIC_TYPE.NENGLI_XJ:
                            states.push({
                                state:
                                    target.unit().armType() == Config.ARM_TYPE.WEN_GUAN
                                        ? BattleConfg.BATTLE_UNIT_STATUS.SPR_STATUS
                                        : BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                                lift: 0,
                            });
                            break;
                        case Config.MAGIC_TYPE.FANGYU_XJ:
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                                lift: 0,
                            });
                            break;
                        case Config.MAGIC_TYPE.SHUAIQI:
                            for (
                                var i = BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS;
                                i <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS;
                                i++
                            )
                                states.push({
                                    state: i,
                                    lift: 0,
                                });
                            break;
                        case Config.MAGIC_TYPE.MABI:
                            if (target.hp_cur() > 0) {
                                harm7 = src.count_magicHarm(magicIdx, target);
                                harm7 = Instance.range(harm7, 1, target.hp_cur());
                                value = harm7 >= target.hp_cur() ? 100 : (100 * harm7) / target.hp();
                            }
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS,
                            });
                            break;
                        case Config.MAGIC_TYPE.FENGZHOU:
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS,
                            });
                            break;
                        case Config.MAGIC_TYPE.HUNLUAN:
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS,
                            });
                            break;
                        case Config.MAGIC_TYPE.ZHONGDU:
                            if (target.hp_cur() > 0) {
                                harm7 = src.count_magicHarm(magicIdx, target);
                                value = harm7 >= target.hp_cur() ? 100 : (100 * harm7) / target.hp();
                            }
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                            });
                            break;
                        case Config.MAGIC_TYPE.MEIHUO:
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS,
                            });
                            break;
                        case Config.MAGIC_TYPE.HUIGUI:
                            states.push({
                                state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                                remove: true,
                            });
                            break;
                        case Config.MAGIC_TYPE.QIANGXING:
                            var ai = target.AI();
                            ai >= BattleConfg.AI.GONG_JI_WU_JIANG &&
                                states.push({
                                    state: BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS,
                                    lift: BattleConfg.UNIT_STATUS_LIFT.UP,
                                });
                    }
                    var jianti = target.unit().skill(Config.SKILL_TYPE.JIANTI);
                    var flag = false;
                    try {
                        for (
                            var states_1 = __values(states), states_1_1 = states_1.next();
                            !states_1_1.done;
                            states_1_1 = states_1.next()
                        ) {
                            var state = states_1_1.value;
                            var remove = false;
                            state.hasOwnProperty('remove') && (remove = state.remove);
                            var lift = 0;
                            state.hasOwnProperty('lift') && (lift = state.lift);
                            if (remove) {
                                if (target.status(state.state) != lift) continue;
                            } else if (target.status(state.state) == lift) continue;
                            switch (state) {
                                case BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS:
                                    if (jianti) {
                                        flag = true;
                                        break;
                                    }
                                    if (target.AI() == BattleConfg.AI.JIAN_SHOU_YUAN_DI) break;
                                    value += 30;
                                    break;
                                case BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS:
                                    if (jianti) {
                                        flag = true;
                                        break;
                                    }
                                    if (
                                        target.unit().armType() == Config.ARM_TYPE.WEN_GUAN &&
                                        (100 * target.mp_cur()) / target.mp() > 20
                                    ) {
                                        value += 50;
                                        break;
                                    }
                                    value += 10;
                                    break;
                                case BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS:
                                    if (jianti) {
                                        flag = true;
                                        break;
                                    }
                                    value += 20;
                                    break;
                                case BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS:
                                    if (jianti) {
                                        flag = true;
                                        break;
                                    }
                                    value += 30;
                                    break;
                                case BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS:
                                    target.AI() != BattleConfg.AI.JIAN_SHOU_YUAN_DI &&
                                        (value += target.unit().isFamous() ? 20 : 10);
                                    break;
                                case 'ms':
                                    value += 40;
                                    break;
                                default:
                                    value += 10;
                            }
                        }
                    } catch (e_29_1) {
                        e_29 = {
                            error: e_29_1,
                        };
                    } finally {
                        try {
                            states_1_1 && !states_1_1.done && (_a = states_1.return) && _a.call(states_1);
                        } finally {
                            if (e_29) throw e_29.error;
                        }
                    }
                    flag &&
                        states.length > 0 &&
                        jianti &&
                        this.notify(
                            3,
                            target.unit().name() +
                                ' 发动【' +
                                jianti.name +
                                '】特技，不受异常',
                        );
                    var rate = src.count_magic_hitRate(target, magicIdx);
                    value = (value * rate) / 100;
                    break;
                case Config.MAGIC_TYPE.HUIFU_MP:
                    if (!target.isCanLan()) break;
                    if (target.isMine(true) != src.isMine(true)) break;
                    var hitarea = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.HITAREA);
                    if (hitarea == Config.ATTACK_RANGE.SELF) {
                        harm7 = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EFFECT) || 40;
                        if (src.hp_cur() <= harm7) break;
                        value = (-100 * harm7) / src.hp();
                        harm7 = Math.min(Math.floor(harm7 / 1.6), target.mp_lose());
                    } else harm7 = src.count_magicHarm(magicIdx, target);
                    value += (100 * harm7) / target.mp();
                    target.unit().isFamous() && (value += 1);
                    target == src && (value += 1);
                    break;
                case Config.MAGIC_TYPE.HUIFU_HP:
                    if (!target.isCanXue()) break;
                    if (target.isMine(true) != src.isMine(true)) break;
                    harm7 = src.count_magicHarm(magicIdx, target);
                    harm7 = Instance.range(harm7, 1, src.hp_lose());
                    value = (100 * harm7) / target.hp();
                    value += target.unit().isFamous() ? 110 : 60;
                    target == src && (value += 10);
                    value *= 2;
            }
            charinfo[exstr] = Math.floor(value);
        }
        return value;
    }
    _countAttackValue(unit, target, charinfo) {
        var value = 0;
        do {
            var key = 'attack_' + unit.unit().id() + '_' + target.unit().id();
            if (!charinfo.hasOwnProperty(key)) {
                var harm = unit.count_attackHarm(target, 0);
                var value3 = void 0;
                value3 = harm >= target.hp_cur() ? 100 : (100 * harm) / target.hp();
                var rate = unit.count_hitRate2(target);
                100 != rate && (value3 = (value3 * rate) / 100);
                charinfo[key] = Math.max(1, Math.floor(value3));
            }
            value = charinfo[key];
        } while (false);
        return value;
    }
    _fastSetUnitPos(c, p) {
        do {
            var x = c.x();
            var y = c.y();
            if (x == p.x && y == p.y) break;
            delete this._unitLayout[x + '_' + y];
            c.setPosFast(p.x, p.y);
            this._unitLayout[p.x + '_' + p.y] = c;
        } while (false);
    }
    _ai(unit, psAry, aiInfo, flag) {
        var e_30, _a, e_31, _b, e_32, _c, e_33, _d, e_34, _e, e_35, _f, e_36, _g;
        void 0 === flag && (flag = 0);
        var retValues;
        do {
            var ai = aiInfo.ai;
            var charinfo = {};
            var canxue = unit.isCanXue();
            var wufan = unit.unit().skill(Config.SKILL_TYPE.WEISHE);
            var huanJi = 0;
            wufan ||
                (huanJi = unit.unit().skill(Config.SKILL_TYPE.HUANJI) || unit.unit().skill(Config.SKILL_TYPE.GANGLIE));
            var ydfz = false;
            0 == flag &&
                (unit.unit().skill(Config.SKILL_TYPE.YDGJ) ||
                    unit.unit().skill(Config.SKILL_TYPE.FZGJ) ||
                    unit.unit().skill(Config.SKILL_TYPE.TCDK)) &&
                (ydfz = true);
            var pp = unit.pos();
            var isNear = !unit.unit().isRemoteArm();
            isNear && unit.unit().armType() == Config.ARM_TYPE.WEN_GUAN && (isNear = false);
            var isMine = unit.isMine();
            var curX = void 0;
            var curY = void 0;
            try {
                for (
                    var psAry_2 = ((e_30 = void 0), __values(psAry)), psAry_2_1 = psAry_2.next();
                    !psAry_2_1.done;
                    psAry_2_1 = psAry_2.next()
                ) {
                    var p = psAry_2_1.value;
                    curX = p.x;
                    curY = p.y;
                    var c3 = this.searchUnitByPos(curX, curY, 0);
                    if (c3) {
                        if (c3 != unit) continue;
                    } else this._fastSetUnitPos(unit, cc.v2(curX, curY));
                    var newValues = {
                        value: 0,
                        x: curX,
                        y: curY,
                    };
                    (ai != BattleConfg.AI.DAO_ZHI_DING_DIAN && ai != BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN) ||
                        (curX == aiInfo.x && curY == aiInfo.y && (newValues.value += 101));
                    var ps = Model.instance().hitareaPoints(Config.ATTACK_RANGE.MO_YU_JIAN3);
                    for (var i = 0; i <= ps.length; i++) {
                        var x = curX;
                        var y = curY;
                        if (i > 0) {
                            var p_2 = ps[i - 1];
                            x += p_2[0];
                            y += p_2[1];
                        }
                        var target = this.searchUnitByPos(x, y, 1);
                        if (!target) continue;
                        var xx = Math.abs(curX - x);
                        var yy = Math.abs(curY - y);
                        var dist = xx + yy - 1;
                        dist = 2 - Math.floor(dist / 2);
                        var val = void 0;
                        if (target.isMine() == isMine) val = dist;
                        else {
                            isNear || (dist *= 2);
                            val = ydfz && Math.max(xx, yy) < 2 ? 2 : -dist;
                        }
                        newValues.value += val;
                    }
                    canxue && (newValues.value += Model.instance().terrainResume(this.getBattleTerrain(curX, curY)).hp);
                    if (!(1 & flag)) {
                        if (unit.unit().skill(Config.SKILL_TYPE.YUDUNG)) break;
                        do {
                            var targets = this.filterHitAreaUnit(unit, unit.hitareaIdx(), 2);
                            if (!targets || targets.length < 1) break;
                            var attack_info = void 0;
                            var effareaIdx = unit.effarea();
                            try {
                                for (
                                    var targets_2 = ((e_31 = void 0), __values(targets)),
                                        targets_2_1 = targets_2.next();
                                    !targets_2_1.done;
                                    targets_2_1 = targets_2.next()
                                ) {
                                    var target = targets_2_1.value;
                                    var value = this._countAttackValue(unit, target, charinfo);
                                    if (value <= 0) continue;
                                    value += Math.abs(unit.x() - target.x()) + Math.abs(unit.y() - target.y());
                                    var canFanji = void 0;
                                    canFanji = !wufan && target.isInAttackRange(unit);
                                    if (2 & flag && canxue && canFanji) continue;
                                    huanJi && (canFanji = !canFanji);
                                    canFanji || (value += 4);
                                    var targets2 = this.filterEffAreaUnit(unit, target, effareaIdx, 42);
                                    if (targets2)
                                        try {
                                            for (
                                                var targets2_1 = ((e_32 = void 0), __values(targets2)),
                                                    targets2_1_1 = targets2_1.next();
                                                !targets2_1_1.done;
                                                targets2_1_1 = targets2_1.next()
                                            ) {
                                                var target_1 = targets2_1_1.value;
                                                value += Math.max(3, this._countAttackValue(unit, target_1, charinfo));
                                            }
                                        } catch (e_32_1) {
                                            e_32 = {
                                                error: e_32_1,
                                            };
                                        } finally {
                                            try {
                                                targets2_1_1 &&
                                                    !targets2_1_1.done &&
                                                    (_c = targets2_1.return) &&
                                                    _c.call(targets2_1);
                                            } finally {
                                                if (e_32) throw e_32.error;
                                            }
                                        }
                                    if (ai == BattleConfg.AI.GONG_JI_WU_JIANG) {
                                        var ids = aiInfo.ids;
                                        -1 != ids.indexOf(target.unit().id()) && (value += 101);
                                    }
                                    value += 10;
                                    (!attack_info || value > attack_info.value) &&
                                        (attack_info = {
                                            value: value,
                                            id: target.unit().id(),
                                            t: 'attack',
                                        });
                                }
                            } catch (e_31_1) {
                                e_31 = {
                                    error: e_31_1,
                                };
                            } finally {
                                try {
                                    targets_2_1 && !targets_2_1.done && (_b = targets_2.return) && _b.call(targets_2);
                                } finally {
                                    if (e_31) throw e_31.error;
                                }
                            }
                            if (!attack_info) break;
                            if (newValues.hasOwnProperty('info') && attack_info.value <= newValues.info.value) break;
                            newValues.info = attack_info;
                        } while (false);
                        do {
                            var magics = unit.magics();
                            if (magics.length < 1) break;
                            if (unit.isFengZhou()) break;
                            var magic_info = void 0;
                            try {
                                for (
                                    var magics_2 = ((e_33 = void 0), __values(magics)), magics_2_1 = magics_2.next();
                                    !magics_2_1.done;
                                    magics_2_1 = magics_2.next()
                                ) {
                                    var magicIdx = magics_2_1.value;
                                    if (unit.getMagicRate(magicIdx, 0, 1).weather < 1) continue;
                                    var addExValue = void 0;
                                    var expend_mp = Model.instance().magicData(
                                        magicIdx,
                                        Config.MAGIC_ATTR_NAME.EXPEND_MP,
                                    );
                                    if (unit.mp_cur() < expend_mp) continue;
                                    var targets = this.filterMagicHitareaUnit(unit, magicIdx);
                                    var mp_value = Math.floor((100 * expend_mp) / unit.mp());
                                    var terrain_rate = unit.terrainImpact();
                                    try {
                                        for (
                                            var targets_3 = ((e_34 = void 0), __values(targets)),
                                                targets_3_1 = targets_3.next();
                                            !targets_3_1.done;
                                            targets_3_1 = targets_3.next()
                                        ) {
                                            var target = targets_3_1.value;
                                            var value2 = this._countMagicValue(magicIdx, unit, target, charinfo);
                                            if (value2 <= 0) continue;
                                            value2 += Math.abs(unit.x() - target.x()) + Math.abs(unit.y() - target.y());
                                            value2 -= mp_value;
                                            do {
                                                var targets2 = this.filterMagicEffareaUnit(unit, target, magicIdx);
                                                if (!targets2) break;
                                                if (targets2.length < 1) {
                                                    value2 -= 10;
                                                    break;
                                                }
                                                try {
                                                    for (
                                                        var targets2_2 = ((e_35 = void 0), __values(targets2)),
                                                            targets2_2_1 = targets2_2.next();
                                                        !targets2_2_1.done;
                                                        targets2_2_1 = targets2_2.next()
                                                    ) {
                                                        var target2 = targets2_2_1.value;
                                                        value2 += this._countMagicValue(
                                                            magicIdx,
                                                            unit,
                                                            target2,
                                                            charinfo,
                                                        );
                                                    }
                                                } catch (e_35_1) {
                                                    e_35 = {
                                                        error: e_35_1,
                                                    };
                                                } finally {
                                                    try {
                                                        targets2_2_1 &&
                                                            !targets2_2_1.done &&
                                                            (_f = targets2_2.return) &&
                                                            _f.call(targets2_2);
                                                    } finally {
                                                        if (e_35) throw e_35.error;
                                                    }
                                                }
                                            } while (false);
                                            100 != terrain_rate && (value2 = Math.floor((100 * value2) / terrain_rate));
                                            if (value2 < 1) continue;
                                            value2++;
                                            if (ai == BattleConfg.AI.GONG_JI_WU_JIANG) {
                                                var ids = aiInfo.ids;
                                                var id1 = target.unit().id();
                                                var find = false;
                                                try {
                                                    for (
                                                        var ids_2 = ((e_36 = void 0), __values(ids)),
                                                            ids_2_1 = ids_2.next();
                                                        !ids_2_1.done;
                                                        ids_2_1 = ids_2.next()
                                                    ) {
                                                        var id = ids_2_1.value;
                                                        if (id1 == id) {
                                                            find = true;
                                                            break;
                                                        }
                                                    }
                                                } catch (e_36_1) {
                                                    e_36 = {
                                                        error: e_36_1,
                                                    };
                                                } finally {
                                                    try {
                                                        ids_2_1 &&
                                                            !ids_2_1.done &&
                                                            (_g = ids_2.return) &&
                                                            _g.call(ids_2);
                                                    } finally {
                                                        if (e_36) throw e_36.error;
                                                    }
                                                }
                                                if (find) {
                                                    if (void 0 == addExValue) {
                                                        var s_type = Model.instance().magicData(
                                                            magicIdx,
                                                            Config.MAGIC_ATTR_NAME.BELONG_CLASS,
                                                        );
                                                        switch (s_type) {
                                                            case Config.MAGIC_CLASS.HUO:
                                                            case Config.MAGIC_CLASS.SHUI:
                                                            case Config.MAGIC_CLASS.FENG:
                                                            case Config.MAGIC_CLASS.TU:
                                                            case Config.MAGIC_CLASS.LEI:
                                                            case Config.MAGIC_CLASS.YISHANG:
                                                            case Config.MAGIC_CLASS.GANRAO:
                                                            case Config.MAGIC_CLASS.TESHU:
                                                                addExValue = true;
                                                                break;
                                                            default:
                                                                addExValue = false;
                                                        }
                                                    }
                                                    addExValue && (value2 += 101);
                                                }
                                            }
                                            value2 += 10;
                                            (!magic_info || value2 > magic_info.value) &&
                                                (magic_info = {
                                                    value: value2,
                                                    id: target.unit().id(),
                                                    magic: magicIdx,
                                                    t: 'magic',
                                                });
                                        }
                                    } catch (e_34_1) {
                                        e_34 = {
                                            error: e_34_1,
                                        };
                                    } finally {
                                        try {
                                            targets_3_1 &&
                                                !targets_3_1.done &&
                                                (_e = targets_3.return) &&
                                                _e.call(targets_3);
                                        } finally {
                                            if (e_34) throw e_34.error;
                                        }
                                    }
                                }
                            } catch (e_33_1) {
                                e_33 = {
                                    error: e_33_1,
                                };
                            } finally {
                                try {
                                    magics_2_1 && !magics_2_1.done && (_d = magics_2.return) && _d.call(magics_2);
                                } finally {
                                    if (e_33) throw e_33.error;
                                }
                            }
                            if (!magic_info) break;
                            if (newValues.hasOwnProperty('info') && magic_info.value <= newValues.info.value) break;
                            newValues.info = magic_info;
                        } while (false);
                    }
                    do {
                        if (retValues) {
                            var newVal = newValues.value;
                            newValues.hasOwnProperty('info') && (newVal += newValues.info.value);
                            var retVal = retValues.value;
                            retValues.hasOwnProperty('info') && (retVal += retValues.info.value);
                            if (newVal <= retVal) break;
                        }
                        retValues = newValues;
                    } while (false);
                }
            } catch (e_30_1) {
                e_30 = {
                    error: e_30_1,
                };
            } finally {
                try {
                    psAry_2_1 && !psAry_2_1.done && (_a = psAry_2.return) && _a.call(psAry_2);
                } finally {
                    if (e_30) throw e_30.error;
                }
            }
            this._fastSetUnitPos(unit, pp);
        } while (false);
        return retValues;
    }
    _aiSearchNearTarget(c) {
        var e_37, _a;
        var ret;
        do {
            var isMine = c.isMine();
            var p = c.pos();
            var min = -1;
            try {
                for (var _b = ((e_37 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var target = _c.value;
                    if (target.isDeath() || !target.visible()) continue;
                    if (target.isMine() == isMine) continue;
                    var p1 = target.pos();
                    var v = Math.abs(p1.x - p.x) + Math.abs(p1.y - p.y);
                    if (-1 == min || v < min) {
                        min = v;
                        ret = target;
                    }
                }
            } catch (e_37_1) {
                e_37 = {
                    error: e_37_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_37) throw e_37.error;
                }
            }
        } while (false);
        return ret;
    }
    _aiHaveAttackTarget(c, psAry, target2) {
        var e_38, _a, e_39, _b, e_40, _c;
        var ret = false;
        do {
            var data = Model.instance().hitarea(c.hitareaIdx());
            if (data.hasOwnProperty('self')) break;
            var isMine = c.isMine();
            if (data.hasOwnProperty('all_screen')) {
                try {
                    for (var _d = ((e_38 = void 0), __values(this._units)), _e = _d.next(); !_e.done; _e = _d.next()) {
                        var unit = _e.value;
                        if (!unit.isExist()) continue;
                        unit.isMine() == isMine && (ret = true);
                        break;
                    }
                } catch (e_38_1) {
                    e_38 = {
                        error: e_38_1,
                    };
                } finally {
                    try {
                        _e && !_e.done && (_a = _d.return) && _a.call(_d);
                    } finally {
                        if (e_38) throw e_38.error;
                    }
                }
                break;
            }
            var atk_range = data.data;
            try {
                for (
                    var psAry_3 = ((e_39 = void 0), __values(psAry)), psAry_3_1 = psAry_3.next();
                    !psAry_3_1.done;
                    psAry_3_1 = psAry_3.next()
                ) {
                    var p = psAry_3_1.value;
                    try {
                        for (
                            var atk_range_1 = ((e_40 = void 0), __values(atk_range)),
                                atk_range_1_1 = atk_range_1.next();
                            !atk_range_1_1.done;
                            atk_range_1_1 = atk_range_1.next()
                        ) {
                            var p1 = atk_range_1_1.value;
                            var target = this.searchUnitByPos(p.x + p1[0], p.y + p1[1], 1);
                            if (!target) continue;
                            if (target != target2) continue;
                            ret = true;
                            break;
                        }
                    } catch (e_40_1) {
                        e_40 = {
                            error: e_40_1,
                        };
                    } finally {
                        try {
                            atk_range_1_1 && !atk_range_1_1.done && (_c = atk_range_1.return) && _c.call(atk_range_1);
                        } finally {
                            if (e_40) throw e_40.error;
                        }
                    }
                    if (ret) break;
                }
            } catch (e_39_1) {
                e_39 = {
                    error: e_39_1,
                };
            } finally {
                try {
                    psAry_3_1 && !psAry_3_1.done && (_b = psAry_3.return) && _b.call(psAry_3);
                } finally {
                    if (e_39) throw e_39.error;
                }
            }
        } while (false);
        return ret;
    }
    _aiHaveAttackTargets(c, psAry) {
        var e_41, _a, e_42, _b, e_43, _c;
        var ret = false;
        do {
            var data = Model.instance().hitarea(c.hitareaIdx());
            if (data.hasOwnProperty('self')) break;
            var isMine = c.isMine();
            if (data.hasOwnProperty('all_screen')) {
                try {
                    for (var _d = ((e_41 = void 0), __values(this._units)), _e = _d.next(); !_e.done; _e = _d.next()) {
                        var unit = _e.value;
                        if (!unit.isExist()) continue;
                        unit.isMine() == isMine && (ret = true);
                        break;
                    }
                } catch (e_41_1) {
                    e_41 = {
                        error: e_41_1,
                    };
                } finally {
                    try {
                        _e && !_e.done && (_a = _d.return) && _a.call(_d);
                    } finally {
                        if (e_41) throw e_41.error;
                    }
                }
                break;
            }
            var atk_range = data.data;
            try {
                for (
                    var psAry_4 = ((e_42 = void 0), __values(psAry)), psAry_4_1 = psAry_4.next();
                    !psAry_4_1.done;
                    psAry_4_1 = psAry_4.next()
                ) {
                    var p = psAry_4_1.value;
                    try {
                        for (
                            var atk_range_2 = ((e_43 = void 0), __values(atk_range)),
                                atk_range_2_1 = atk_range_2.next();
                            !atk_range_2_1.done;
                            atk_range_2_1 = atk_range_2.next()
                        ) {
                            var p1 = atk_range_2_1.value;
                            var target = this.searchUnitByPos(p.x + p1[0], p.y + p1[1], 1);
                            if (!target) continue;
                            if (target.isMine() == isMine) continue;
                            ret = true;
                            break;
                        }
                    } catch (e_43_1) {
                        e_43 = {
                            error: e_43_1,
                        };
                    } finally {
                        try {
                            atk_range_2_1 && !atk_range_2_1.done && (_c = atk_range_2.return) && _c.call(atk_range_2);
                        } finally {
                            if (e_43) throw e_43.error;
                        }
                    }
                    if (ret) break;
                }
            } catch (e_42_1) {
                e_42 = {
                    error: e_42_1,
                };
            } finally {
                try {
                    psAry_4_1 && !psAry_4_1.done && (_b = psAry_4.return) && _b.call(psAry_4);
                } finally {
                    if (e_42) throw e_42.error;
                }
            }
        } while (false);
        return ret;
    }
    s_AISelectMovePoint(data) {
        var e_44, _a, e_45, _b;
        var c = data.unit;
        var selfPos = c.pos();
        var ret = {
            x: selfPos.x,
            y: selfPos.y,
        };
        var psAry = data.psAry;
        var psHash = data.psHash;
        var ai = c.AI();
        var targetID = c.targetId();
        var targetXPos = c.targetXPos();
        var targetYPos = c.targetYPos();
        c.isMaBi()
            ? (ai = BattleConfg.AI.JIAN_SHOU_YUAN_DI)
            : c.control() && ai == BattleConfg.AI.JIAN_SHOU_YUAN_DI && (ai = BattleConfg.AI.ZHU_DONG_CHU_JI);
        while (true) {
            if (ai == BattleConfg.AI.DAO_ZHI_DING_DIAN && targetXPos == selfPos.x && targetYPos == selfPos.y) {
                ai = BattleConfg.AI.BEI_DONG_CHU_JI;
                c.setAI(ai);
                continue;
            }
            if (ai == BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN && targetXPos == selfPos.x && targetYPos == selfPos.y) {
                ai = BattleConfg.AI.JIAN_SHOU_YUAN_DI;
                c.setAI(ai);
                continue;
            }
            if (
                (ai == BattleConfg.AI.BEI_DONG_CHU_JI ||
                    ai == BattleConfg.AI.ZHU_DONG_CHU_JI ||
                    ai == BattleConfg.AI.GONG_JI_WU_JIANG ||
                    ai == BattleConfg.AI.DAO_ZHI_DING_DIAN) &&
                c.isCanXue()
            ) {
                var find = false;
                try {
                    for (
                        var psAry_5 = ((e_44 = void 0), __values(psAry)), psAry_5_1 = psAry_5.next();
                        !psAry_5_1.done;
                        psAry_5_1 = psAry_5.next()
                    ) {
                        var p = psAry_5_1.value;
                        var x = p.x;
                        var y = p.y;
                        var idx = this.getBattleTerrain(x, y);
                        if (-1 == idx) continue;
                        if (Model.instance().terrainResume(idx).hp > 0) {
                            if (targetXPos == x && targetYPos == y) ai = BattleConfg.AI.JIAN_SHOU_YUAN_DI;
                            else {
                                ai = BattleConfg.AI.DAO_ZHI_DING_DIAN;
                                targetXPos = x;
                                targetYPos = y;
                            }
                            find = true;
                            break;
                        }
                    }
                } catch (e_44_1) {
                    e_44 = {
                        error: e_44_1,
                    };
                } finally {
                    try {
                        psAry_5_1 && !psAry_5_1.done && (_a = psAry_5.return) && _a.call(psAry_5);
                    } finally {
                        if (e_44) throw e_44.error;
                    }
                }
                if (find) break;
                var target = this.getFirstLiveUnit(c.type(true));
                if (target && target != c) {
                    if (target.isDeath() || !target.visible()) break;
                    ai = BattleConfg.AI.GEN_SUI_WU_JIANG;
                    targetID = target.unit().id();
                    var pos = target.pos();
                    targetXPos = pos.x;
                    targetYPos = pos.y;
                    break;
                }
            }
            if (ai == BattleConfg.AI.GEN_SUI_WU_JIANG || ai == BattleConfg.AI.GONG_JI_WU_JIANG) {
                var target = this.unit(targetID);
                if (!target || !target.isExist()) {
                    ai = BattleConfg.AI.ZHU_DONG_CHU_JI;
                    c.setAI(ai);
                    continue;
                }
                var pos = target.pos();
                targetXPos = pos.x;
                targetYPos = pos.y;
                ai = BattleConfg.AI.DAO_ZHI_DING_DIAN;
            }
            break;
        }
        while (true) {
            switch (ai) {
                case BattleConfg.AI.BEI_DONG_CHU_JI:
                    ret = this._aiHaveAttackTargets(c, psAry)
                        ? this._ai(c, psAry, {
                              ai: ai,
                          })
                        : this._ai(c, [selfPos], {
                              ai: ai,
                          });
                    break;
                case BattleConfg.AI.ZHU_DONG_CHU_JI:
                    if (this._aiHaveAttackTargets(c, psAry))
                        ret = this._ai(c, psAry, {
                            ai: ai,
                        });
                    else {
                        var target = this._aiSearchNearTarget(c);
                        if (!target) break;
                        var p = target.pos();
                        var list = this.AStar2(c, p.x, p.y, psHash);
                        if (!list) break;
                        ret = this._ai(c, [cc.v2(list.x, list.y)], {
                            ai: ai,
                        });
                    }
                    break;
                case BattleConfg.AI.JIAN_SHOU_YUAN_DI:
                    ret = this._ai(c, [selfPos], {
                        ai: ai,
                    });
                    break;
                case BattleConfg.AI.GONG_JI_WU_JIANG:
                    var target = this.unit(targetID);
                    var p = target.pos();
                    targetXPos = p.x;
                    targetYPos = p.y;
                case BattleConfg.AI.DAO_ZHI_DING_DIAN:
                    var target = this.searchUnitByPos(targetXPos, targetYPos, 0);
                    if (target)
                        if (target.isMine() != c.isMine()) {
                            if (this._aiHaveAttackTarget(c, psAry, target)) {
                                ret = this._ai(c, psAry, {
                                    ai: ai,
                                    ids: [targetID],
                                });
                                break;
                            }
                        } else {
                            var p = this.findEmptyPos(c, cc.v2(targetXPos, targetYPos));
                            if (p) {
                                targetXPos = p.x;
                                targetYPos = p.y;
                            }
                        }
                    if (psHash.hasOwnProperty(targetXPos + '_' + targetYPos)) {
                        ret = this._ai(c, psAry, {
                            ai: BattleConfg.AI.DAO_ZHI_DING_DIAN,
                            x: targetXPos,
                            y: targetYPos,
                        });
                        break;
                    }
                    if (Math.abs(selfPos.x - targetXPos) + Math.abs(selfPos.y - targetYPos) > 1) {
                        var list = this.AStar2(c, targetXPos, targetYPos, psHash);
                        if (list) {
                            var hitarea = Model.instance().hitareaPoints(Config.ATTACK_RANGE.QUN_XIONG);
                            var curx = list.x;
                            var cury = list.y;
                            var isMine = c.isMine();
                            var ids = [];
                            try {
                                for (
                                    var hitarea_1 = ((e_45 = void 0), __values(hitarea)),
                                        hitarea_1_1 = hitarea_1.next();
                                    !hitarea_1_1.done;
                                    hitarea_1_1 = hitarea_1.next()
                                ) {
                                    var p = hitarea_1_1.value;
                                    var target8 = this.searchUnitByPos(p[0] + curx, p[1] + cury, 1);
                                    if (!target8) continue;
                                    if (target8.isMine() == isMine) continue;
                                    ids.push(target8.unit().id());
                                }
                            } catch (e_45_1) {
                                e_45 = {
                                    error: e_45_1,
                                };
                            } finally {
                                try {
                                    hitarea_1_1 && !hitarea_1_1.done && (_b = hitarea_1.return) && _b.call(hitarea_1);
                                } finally {
                                    if (e_45) throw e_45.error;
                                }
                            }
                            ret =
                                ids.length > 0
                                    ? this._ai(c, psAry, {
                                          ai: BattleConfg.AI.GONG_JI_WU_JIANG,
                                          ids: ids,
                                      })
                                    : this._ai(c, [cc.v2(list.x, list.y)], {
                                          ai: BattleConfg.AI.ZHU_DONG_CHU_JI,
                                      });
                            break;
                        }
                    }
                    ret = this._ai(c, psAry, {
                        ai: BattleConfg.AI.ZHU_DONG_CHU_JI,
                    });
                    break;
                case BattleConfg.AI.GEN_SUI_WU_JIANG:
                    var target9 = this.unit(targetID);
                    var p = target9.pos();
                    targetXPos = p.x;
                    targetYPos = p.y;
                case BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN:
                    var target = this.searchUnitByPos(targetXPos, targetYPos, 0);
                    if (target)
                        if (target.isMine() != c.isMine()) {
                            if (this._aiHaveAttackTarget(c, psAry, target)) {
                                ret = this._ai(c, psAry, {
                                    ai: ai,
                                    ids: [targetID],
                                });
                                break;
                            }
                        } else {
                            var p = this.findEmptyPos(c, cc.v2(targetXPos, targetYPos));
                            if (p) {
                                targetXPos = p.x;
                                targetYPos = p.y;
                            }
                        }
                    if (psHash.hasOwnProperty(targetXPos + '_' + targetYPos)) {
                        ret = this._ai(
                            c,
                            psAry,
                            {
                                ai: BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN,
                                x: targetXPos,
                                y: targetYPos,
                            },
                            2,
                        );
                        break;
                    }
                    var list = this.AStar2(c, targetXPos, targetYPos, psHash, 1);
                    var data_4 = {
                        ai: BattleConfg.AI.TAO_ZHI_ZHI_DING_DIAN,
                        x: targetXPos,
                        y: targetYPos,
                    };
                    if (list) {
                        ret = this._ai(c, [list], data_4, 2);
                        break;
                    }
                    ret = this._ai(c, psAry, {
                        ai: BattleConfg.AI.ZHU_DONG_CHU_JI,
                    });
            }
            break;
        }
        ret ||
            (ret = {
                x: selfPos.x,
                y: selfPos.y,
            });
        return ret;
    }
    setCurUnit2(c) {
        this._cur_unit['0'] = c;
        switch (c.type(true)) {
            case Config.UNIT_TYPE.MINE:
                this._cur_unit['3'] = c;
            case Config.UNIT_TYPE.FRIEND:
                this._cur_unit['1'] = c;
                break;
            case Config.UNIT_TYPE.ENEMY:
                this._cur_unit['2'] = c;
        }
    }
    searchUnitByPos(x, y, flag) {
        var ret;
        do {
            var key = x + '_' + y;
            if (!this._unitLayout.hasOwnProperty(key)) break;
            var c = this._unitLayout[key];
            if (1 & flag && c.isDeath()) break;
            ret = c;
        } while (false);
        return ret;
    }
    turnPos(x, y) {
        var x1 = x * Config.TITLE_SIZE;
        var y1 = y * Config.TITLE_SIZE;
        var half = Config.TITLE_SIZE / 2;
        x1 += half;
        y1 += half;
        var size = this.map.node.getContentSize();
        x1 -= size.width / 2;
        y1 -= size.height / 2;
        y1 *= -1;
        return cc.v3(x1, y1, 0);
    }
    setBattleTerrain(x, y, val) {
        this._battleTerrain[y][x] = val;
    }
    getBattleTerrain(x, y) {
        if (!this._battleTerrain) return Config.TERRAIN.UNKNOW;
        var ret = this._battleTerrain[y][x];
        do {
            if (!this._objects) break;
            var key = x + '_' + y;
            if (!this._objects.hasOwnProperty(key)) break;
            ret = this._objects[key].terrain;
        } while (false);
        return ret;
    }
    loadBg2(map, func) {
        this._bgIndex = map;
        this.dispatchEvent('CHANGE_MAP', map + 1);
        this.loadByUrl(
            (data1) => {
                if (data1.err) return;
                var info = data1.ret.json;
                this.loadByUrl(
                    (data) => {
                        var e_46, _a;
                        if (data.err) return;
                        this.map.spriteFrame = new cc.SpriteFrame(data.ret);
                        this._battleTerrain = info.data;
                        this._mapW = info.width;
                        this._mapH = info.height;
                        if (this._objects)
                            for (var key in this._objects) {
                                var gate = this._objects[key];
                                gate.node.position = cc.v3(0, 0, 0);
                            }
                        var sv = this.seekCompByName(cc.ScrollView, 'ScrollView');
                        var layout2 = sv.content.getComponent(cc.Layout);
                        layout2.updateLayout();
                        try {
                            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                                var unit = _c.value;
                                if (!unit.visible()) continue;
                                var p = unit.pos();
                                unit.setPosFast(-1, -1);
                                p = this.findEmptyPos(unit, p);
                                unit.setPos(p.x, p.y);
                            }
                        } catch (e_46_1) {
                            e_46 = {
                                error: e_46_1,
                            };
                        } finally {
                            try {
                                _c && !_c.done && (_a = _b.return) && _a.call(_b);
                            } finally {
                                if (e_46) throw e_46.error;
                            }
                        }
                        if (this._objects)
                            for (var key in this._objects) {
                                var gate = this._objects[key];
                                gate.node.position = cc.v3(this._countPos(gate.x, gate.y));
                            }
                        func();
                    },
                    'Global/texture/HM/HM_' + (map + 1) + '-1',
                    cc.Texture2D,
                );
            },
            'Global/data/Hexzmap/Hexzmap_' + map,
            cc.JsonAsset,
        );
    }
    loadBg(fightMap) {
        this.pause();
        this.loadBg2(fightMap, this.resume.bind(this));
    }
    draw() {
        if (!this._isDraw) {
            this._isDraw = true;
            this.removeLayer(Battle.LAYER.BattleInitLayer);
        }
    }
    units() {
        return this._units;
    }
    onUnitClick(sender, type) {
        if (2 != type) return;
        this.cmdToast('角色被点击');
    }
    getDyingUnits() {
        var e_47, _a;
        var ret = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (!unit.isDying()) continue;
                ret.push(unit);
            }
        } catch (e_47_1) {
            e_47 = {
                error: e_47_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_47) throw e_47.error;
            }
        }
        ret.length > 1 && this.sortUnits(ret);
        return ret;
    }
    sortUnits(cs) {
        cs.sort(function (a, b) {
            var p1 = a.pos();
            var p2 = b.pos();
            var v1 = 100 * p1.y + p1.x;
            var v2 = 100 * p2.y + p2.x;
            return v1 - v2;
        });
    }
    getRound() {
        return this._round;
    }
    showRoundLayer(func) {
        this.addLayer(Battle.LAYER.RoundLayer, {
            end: this._round >= this._maxRound,
            round: this._round,
            fn: func,
        });
    }
    addRound() {
        this._round++;
    }
    _execControlScript(load) {
        var helper = createCoroutine();
        ControlScript.ctrl_mine(helper);
        helper.next({
            delegate: this,
            helper: helper,
            isLoad: load,
        });
    }
    showEnemyRound(func) {
        this.addLayer(Battle.LAYER.RoundLayer, {
            fn: function () {
                func();
            },
        });
    }
    run_script(func) {
        this.nextFrameExec(() => {
            this._run_battleHelper(func);
        });
    }
    _run_battleHelper(callback) {
        var _helper = createCoroutine();
        RControlScript_1.RControlScript(_helper);
        var sceIdx;
        var name;
        if (this._flag & BATTLE_FLAG.TRAIN) name = 'Global/data/PyScript/train';
        else {
            sceIdx = Model.instance().stage();
            name = 'Global/data/PyScript/S/S_' + sceIdx;
        }
        var data = {
            delegate: this,
            helper: _helper,
            filename: name,
            func: () => {
                var e_48, _a;
                try {
                    for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var c = _c.value;
                        if (!c.isExist()) continue;
                        if (c.dir() == c.lastDir()) continue;
                        c.defaultAction(c.lastDir());
                    }
                } catch (e_48_1) {
                    e_48 = {
                        error: e_48_1,
                    };
                } finally {
                    try {
                        _c && !_c.done && (_a = _b.return) && _a.call(_b);
                    } finally {
                        if (e_48) throw e_48.error;
                    }
                }
                callback && callback();
            },
        };
        _helper.next(data);
    }
    _showTargetMagicHitInfo(src, target, magicIdx) {
        var mzl = src.count_magic_hitRate(target, magicIdx);
        var info = {
            hit_rate: mzl,
        };
        do {
            var harm7 = src.count_magicHarm(magicIdx, target);
            if (void 0 == harm7) break;
            var key = void 0;
            var magic_type = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TYPE);
            switch (magic_type) {
                case Config.MAGIC_TYPE.GONG_HUO:
                case Config.MAGIC_TYPE.GONG_SHUI:
                case Config.MAGIC_TYPE.GONG_DI:
                case Config.MAGIC_TYPE.GONG_FENG:
                case Config.MAGIC_TYPE.LEI_JI:
                case Config.MAGIC_TYPE.XI_XUE:
                case Config.MAGIC_TYPE.ZHONGDU:
                case Config.MAGIC_TYPE.MABI:
                    harm7 = -Instance.range(harm7, 1, target.hp_cur());
                    key = 'hp_add';
                    break;
                case Config.MAGIC_TYPE.HUIFU_HP:
                    harm7 = Instance.range(harm7, 1, target.hp_lose());
                    key = 'hp_add';
                    break;
                case Config.MAGIC_TYPE.XISHOU_MP:
                    harm7 = -Instance.range(harm7, 1, target.mp_cur());
                    key = 'mp_add';
                    break;
                case Config.MAGIC_TYPE.HUIFU_MP:
                    harm7 = Instance.range(harm7, 1, target.mp_lose());
                    key = 'mp_add';
            }
            if (void 0 == key) break;
            info[key] = harm7;
        } while (false);
        target.showHarmBar(info);
    }
    filterMagicHitareaUnit(src, magicIdx) {
        var e_49, _a;
        var hitarea = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.HITAREA);
        var target = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TARGET);
        var flag = 8;
        target == Config.MAGIC_TARGET.MINE ? (flag |= 129) : (flag |= 2);
        var units = this.filterHitAreaUnit(src, hitarea, flag);
        var units2 = [];
        try {
            for (
                var units_3 = __values(units), units_3_1 = units_3.next();
                !units_3_1.done;
                units_3_1 = units_3.next()
            ) {
                var unit = units_3_1.value;
                var terrain = this.getBattleTerrain(unit.x(), unit.y());
                var rate = src.getMagicRate(magicIdx, terrain);
                if (rate.weather < 1 || rate.terrain < 1) continue;
                units2.push(unit);
            }
        } catch (e_49_1) {
            e_49 = {
                error: e_49_1,
            };
        } finally {
            try {
                units_3_1 && !units_3_1.done && (_a = units_3.return) && _a.call(units_3);
            } finally {
                if (e_49) throw e_49.error;
            }
        }
        units = units2;
        return units;
    }
    filterEffAreaUnit(src, dsc, effareaIdx, flag) {
        var e_50, _a, e_51, _b;
        var ret2 = [];
        do {
            var targets = void 0;
            do {
                var info = Model.instance().effarea(effareaIdx);
                var pos = void 0;
                do {
                    if (info.hasOwnProperty('data')) {
                        pos = info.data;
                        break;
                    }
                    if (info.hasOwnProperty('len')) {
                        if (!dsc) break;
                        if (src == dsc) break;
                        var p1 = src.pos();
                        var p2 = dsc.pos();
                        var x = p2.x - p1.x;
                        var y = p2.y - p1.y;
                        0 != x && (x = x > 0 ? 1 : -1);
                        0 != y && (y = y > 0 ? 1 : -1);
                        var x1 = x;
                        var y1 = y;
                        var len = info.len;
                        pos = [];
                        for (var i = 0; i < len; i++) {
                            pos.push([x1, y1]);
                            x1 += x;
                            y1 += y;
                        }
                        break;
                    }
                    var hengsao = false;
                    info.hasOwnProperty('hengsao') && (hengsao = info.hengsao);
                    if (hengsao) {
                        if (!dsc) break;
                        var p1 = src.pos();
                        var p2 = dsc.pos();
                        var x = p1.x - p2.x;
                        var y = p1.y - p2.y;
                        var x1 = 0,
                            y1 = 0;
                        0 != x && (x1 = x > 0 ? 1 : -1);
                        0 != y && (y1 = y > 0 ? 1 : -1);
                        if (0 == x1 && 0 == y1) break;
                        pos = [];
                        if (0 == x1) {
                            pos.push([-1, 0]);
                            pos.push([1, 0]);
                        } else if (0 == y1) {
                            pos.push([0, -1]);
                            pos.push([0, 1]);
                        } else {
                            pos.push([x1, 0]);
                            pos.push([0, y1]);
                        }
                        break;
                    }
                } while (false);
                if (!pos) break;
                var p = void 0;
                do {
                    if (dsc) {
                        var self = false;
                        info.hasOwnProperty('self') && (self = info.self);
                        if (!self) {
                            p = dsc.pos();
                            break;
                        }
                    }
                    p = src.pos();
                } while (false);
                targets = [];
                try {
                    for (
                        var pos_1 = ((e_50 = void 0), __values(pos)), pos_1_1 = pos_1.next();
                        !pos_1_1.done;
                        pos_1_1 = pos_1.next()
                    ) {
                        var v = pos_1_1.value;
                        var unit = this.searchUnitByPos(v[0] + p.x, v[1] + p.y, 1);
                        if (!unit) continue;
                        targets.push(unit);
                    }
                } catch (e_50_1) {
                    e_50 = {
                        error: e_50_1,
                    };
                } finally {
                    try {
                        pos_1_1 && !pos_1_1.done && (_a = pos_1.return) && _a.call(pos_1);
                    } finally {
                        if (e_50) throw e_50.error;
                    }
                }
            } while (false);
            if (16 & flag) {
                targets || (targets = []);
                targets.unshift(dsc);
            }
            if (!targets || targets.length < 1) break;
            if (32 & flag) {
                var idx = targets.indexOf(dsc);
                -1 != idx && targets.splice(idx, 1);
            }
            var isMine = void 0;
            if (3 & flag) {
                isMine = src.isMine();
                2 & flag && (isMine = !isMine);
            }
            try {
                for (
                    var targets_4 = ((e_51 = void 0), __values(targets)), targets_4_1 = targets_4.next();
                    !targets_4_1.done;
                    targets_4_1 = targets_4.next()
                ) {
                    var target = targets_4_1.value;
                    if (void 0 != isMine && target.isMine() != isMine) continue;
                    if (8 & flag && !target.isExist()) continue;
                    ret2.push(target);
                    if (4 & flag) break;
                }
            } catch (e_51_1) {
                e_51 = {
                    error: e_51_1,
                };
            } finally {
                try {
                    targets_4_1 && !targets_4_1.done && (_b = targets_4.return) && _b.call(targets_4);
                } finally {
                    if (e_51) throw e_51.error;
                }
            }
        } while (false);
        return ret2;
    }
    filterMagicEffareaUnit(src, dsc, magicIdx, flag1) {
        var e_52, _a;
        void 0 === flag1 && (flag1 = 0);
        var ret;
        do {
            var effareaIdx = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EFFAREA);
            var flag = 8;
            var ignore_unit_type =
                Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.IGNORE_UNIT_TYPE) || false;
            if (!ignore_unit_type) {
                var target = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TARGET);
                flag |= target == Config.MAGIC_TARGET.ENEMY ? 2 : 1;
            }
            1 & flag1 && (flag |= 16);
            var targets = this.filterEffAreaUnit(src, dsc, effareaIdx, flag);
            if (!targets || targets.length < 1) break;
            ret = [];
            try {
                for (
                    var targets_5 = ((e_52 = void 0), __values(targets)), targets_5_1 = targets_5.next();
                    !targets_5_1.done;
                    targets_5_1 = targets_5.next()
                ) {
                    var target = targets_5_1.value;
                    var p = target.pos();
                    var rate = src.getMagicRate(magicIdx, this.getBattleTerrain(p.x, p.y));
                    if (rate.weather < 1 || rate.terrain < 1) continue;
                    ret.push(target);
                }
            } catch (e_52_1) {
                e_52 = {
                    error: e_52_1,
                };
            } finally {
                try {
                    targets_5_1 && !targets_5_1.done && (_a = targets_5.return) && _a.call(targets_5);
                } finally {
                    if (e_52) throw e_52.error;
                }
            }
        } while (false);
        return ret;
    }
    _showMoveArea(src, arys) {
        var e_53, _a;
        var tileds = [];
        do {
            var tag = src.control() ? BattleConfg.HITAREA_INDEX.BLUE : BattleConfg.HITAREA_INDEX.GREEN;
            var key = String(tag);
            var nodePool = void 0;
            this._nodePool.hasOwnProperty(key) && (nodePool = this._nodePool[key]);
            try {
                for (
                    var arys_1 = ((e_53 = void 0), __values(arys)), arys_1_1 = arys_1.next();
                    !arys_1_1.done;
                    arys_1_1 = arys_1.next()
                ) {
                    var pos = arys_1_1.value;
                    var node1 = void 0;
                    var lab = void 0;
                    if (nodePool && nodePool.size() > 0) {
                        node1 = nodePool.get();
                        node1.parent = this.map.node;
                        node1.active = true;
                        var node2 = this.seekNodeByName('node2', node1);
                        lab = node2.getComponent(cc.Label);
                    } else {
                        node1 = new cc.Node();
                        node1.parent = this.map.node;
                        node1['tag2'] = tag;
                        node1.setContentSize(48, 48);
                        var ss = node1.addComponent(cc.Sprite);
                        ss.spriteFrame = this.areas[tag];
                        var node2 = new cc.Node();
                        node2.parent = node1;
                        node2.name = 'node2';
                        node2.setContentSize(48, 15);
                        node2.setAnchorPoint(0, 0);
                        node2.setPosition(cc.v3(-24, -24));
                        lab = node2.addComponent(cc.Label);
                        lab.horizontalAlign = cc.Label.HorizontalAlign.LEFT;
                        lab.verticalAlign = cc.Label.VerticalAlign.BOTTOM;
                        lab.fontSize = 12;
                        lab.lineHeight = 12;
                    }
                    node1.position = this.turnPos(pos.x, pos.y);
                    var v = src.terrainImpact(cc.v2(pos.x, pos.y));
                    lab.string = String(v);
                    tileds.push(node1);
                }
            } catch (e_53_1) {
                e_53 = {
                    error: e_53_1,
                };
            } finally {
                try {
                    arys_1_1 && !arys_1_1.done && (_a = arys_1.return) && _a.call(arys_1);
                } finally {
                    if (e_53) throw e_53.error;
                }
            }
        } while (false);
        return tileds;
    }
    _showHitArea(pos, hitareaIdx, haveSelf, isBox) {
        var e_54, _a;
        var tileds = [];
        do {
            var hitarea = Model.instance().hitarea(hitareaIdx);
            var arys = void 0;
            if (hitarea.hasOwnProperty('all_screen') && hitarea.all_screen) {
                var node1 = new cc.Node();
                node1.parent = this.map.node;
                var ss = node1.addComponent(cc.Sprite);
                ss.spriteFrame = this.areas[BattleConfg.HITAREA_INDEX.RED];
                ss.sizeMode = cc.Sprite.SizeMode.CUSTOM;
                node1.setContentSize(this._mapW * Config.TITLE_SIZE, this._mapH * Config.TITLE_SIZE);
                tileds.push(node1);
                break;
            }
            do {
                if (hitarea.hasOwnProperty('self') && hitarea.self) {
                    arys = [[0, 0]];
                    break;
                }
                if (hitarea.hasOwnProperty('data'))
                    if (haveSelf) {
                        arys = Tool.clone(hitarea.data);
                        arys.unshift([0, 0]);
                    } else arys = hitarea.data;
            } while (false);
            var tag = isBox ? BattleConfg.HITAREA_INDEX.RED_BOX : BattleConfg.HITAREA_INDEX.RED;
            var key = String(tag);
            var nodePool = void 0;
            this._nodePool.hasOwnProperty(key) && (nodePool = this._nodePool[key]);
            try {
                for (
                    var arys_2 = ((e_54 = void 0), __values(arys)), arys_2_1 = arys_2.next();
                    !arys_2_1.done;
                    arys_2_1 = arys_2.next()
                ) {
                    var ary2 = arys_2_1.value;
                    var x = pos.x + ary2[0];
                    var y = pos.y + ary2[1];
                    var node1 = void 0;
                    if (nodePool && nodePool.size() > 0) {
                        node1 = nodePool.get();
                        node1.parent = this.map.node;
                        node1.active = true;
                    } else {
                        node1 = new cc.Node();
                        node1.parent = this.map.node;
                        node1['tag2'] = tag;
                        var ss = node1.addComponent(cc.Sprite);
                        ss.spriteFrame = this.areas[tag];
                    }
                    node1.position = this.turnPos(x, y);
                    tileds.push(node1);
                }
            } catch (e_54_1) {
                e_54 = {
                    error: e_54_1,
                };
            } finally {
                try {
                    arys_2_1 && !arys_2_1.done && (_a = arys_2.return) && _a.call(arys_2);
                } finally {
                    if (e_54) throw e_54.error;
                }
            }
        } while (false);
        return tileds;
    }
    _showEffArea(effareaIdx) {
        var e_55, _a;
        var tileds = [];
        do {
            var effarea = Model.instance().effarea(effareaIdx);
            if (!effarea.hasOwnProperty('data')) break;
            if (effarea.hasOwnProperty('self') && effarea.self) break;
            var tag = BattleConfg.HITAREA_INDEX.GREEN_BOX;
            var key = String(tag);
            var nodePool = void 0;
            this._nodePool.hasOwnProperty(key) && (nodePool = this._nodePool[key]);
            var exPos = effarea.data;
            try {
                for (
                    var exPos_1 = ((e_55 = void 0), __values(exPos)), exPos_1_1 = exPos_1.next();
                    !exPos_1_1.done;
                    exPos_1_1 = exPos_1.next()
                ) {
                    var ary2 = exPos_1_1.value;
                    var x = ary2[0] * Config.TITLE_SIZE;
                    var y = ary2[1] * Config.TITLE_SIZE;
                    var node1 = void 0;
                    if (nodePool && nodePool.size() > 0) {
                        node1 = nodePool.get();
                        node1.parent = this._cursor.node;
                        node1.active = true;
                    } else {
                        node1 = new cc.Node();
                        node1.zIndex = 1;
                        node1.parent = this._cursor.node;
                        node1['tag2'] = tag;
                        var ss = node1.addComponent(cc.Sprite);
                        ss.spriteFrame = this.areas[tag];
                    }
                    node1.position = cc.v3(x, y);
                    tileds.push(node1);
                }
            } catch (e_55_1) {
                e_55 = {
                    error: e_55_1,
                };
            } finally {
                try {
                    exPos_1_1 && !exPos_1_1.done && (_a = exPos_1.return) && _a.call(exPos_1);
                } finally {
                    if (e_55) throw e_55.error;
                }
            }
        } while (false);
        return tileds;
    }
    showMagickRange(src, magic) {
        var e_56, _a, e_57, _b;
        var data = {};
        do {
            var target = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.TARGET);
            var hitarea = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.HITAREA);
            data.tileds = this._showHitArea(src.pos(), hitarea, target == Config.MAGIC_TARGET.MINE, false);
            var effarea = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.EFFAREA);
            if (effarea != Config.EFFECT_RANGE.ZHUORE) {
                var random_target = Model.instance().magicData(magic, Config.MAGIC_ATTR_NAME.RANDOM_TARGET);
                random_target && (effarea = Config.EFFECT_RANGE.ZHUORE);
            }
            var tileds = this._showEffArea(effarea);
            try {
                for (
                    var tileds_2 = ((e_56 = void 0), __values(tileds)), tileds_2_1 = tileds_2.next();
                    !tileds_2_1.done;
                    tileds_2_1 = tileds_2.next()
                ) {
                    var tiled = tileds_2_1.value;
                    data.tileds.push(tiled);
                }
            } catch (e_56_1) {
                e_56 = {
                    error: e_56_1,
                };
            } finally {
                try {
                    tileds_2_1 && !tileds_2_1.done && (_a = tileds_2.return) && _a.call(tileds_2);
                } finally {
                    if (e_56) throw e_56.error;
                }
            }
            var units = this.filterMagicHitareaUnit(src, magic);
            try {
                for (
                    var units_4 = ((e_57 = void 0), __values(units)), units_4_1 = units_4.next();
                    !units_4_1.done;
                    units_4_1 = units_4.next()
                ) {
                    var r = units_4_1.value;
                    this._showTargetMagicHitInfo(src, r, magic);
                }
            } catch (e_57_1) {
                e_57 = {
                    error: e_57_1,
                };
            } finally {
                try {
                    units_4_1 && !units_4_1.done && (_b = units_4.return) && _b.call(units_4);
                } finally {
                    if (e_57) throw e_57.error;
                }
            }
            data.targets = units;
        } while (false);
        return data;
    }
    showSwapRange(c) {
        return {
            tileds: this._showHitArea(c.pos(), Config.ATTACK_RANGE.BU_BING, false, false),
            targets: this.filterHitAreaUnit(c, Config.ATTACK_RANGE.BU_BING, 1),
        };
    }
    showUsePropertyRange(c, item) {
        var e_58, _a;
        var data = {
            tileds: [],
            targets: {},
            points: {},
        };
        do {
            data.tileds = this._showHitArea(c.pos(), Config.ATTACK_RANGE.BU_BING, true, false);
            var targets = this.filterHitAreaUnit(c, Config.ATTACK_RANGE.BU_BING, 129);
            data.targets = targets;
            if (!item) break;
            var skills = item.skills();
            var skill = skills[0];
            var type = skill.i;
            var value3 = skill.v;
            try {
                for (
                    var targets_6 = ((e_58 = void 0), __values(targets)), targets_6_1 = targets_6.next();
                    !targets_6_1.done;
                    targets_6_1 = targets_6.next()
                ) {
                    var target = targets_6_1.value;
                    var data4 = void 0;
                    switch (type) {
                        case Config.SKILL_TYPE.HUIFUHP:
                            data4 = {
                                hp_add: value3 > 0 ? value3 : target.hp(),
                            };
                            break;
                        case Config.SKILL_TYPE.HUIFUMP:
                            data4 = {
                                mp_add: value3 > 0 ? value3 : target.mp(),
                            };
                            break;
                        case Config.SKILL_TYPE.BZSS:
                            var ret = target.unit().canUpgreadArm();
                            if (ret < 1) continue;
                            data4 = {
                                hp_add: 1,
                            };
                            break;
                        default:
                            continue;
                    }
                    target.showHarmBar(data4);
                }
            } catch (e_58_1) {
                e_58 = {
                    error: e_58_1,
                };
            } finally {
                try {
                    targets_6_1 && !targets_6_1.done && (_a = targets_6.return) && _a.call(targets_6);
                } finally {
                    if (e_58) throw e_58.error;
                }
            }
        } while (false);
        return data;
    }
    showAttackRange(c, condition) {
        var e_59, _a, e_60, _b;
        void 0 === condition && (condition = null);
        var data = {};
        do {
            var hitareaIdx = c.hitareaIdx();
            data.tileds = this._showHitArea(c.pos(), hitareaIdx, false, false);
            var tileds = this._showEffArea(c.effarea());
            try {
                for (
                    var tileds_3 = ((e_59 = void 0), __values(tileds)), tileds_3_1 = tileds_3.next();
                    !tileds_3_1.done;
                    tileds_3_1 = tileds_3.next()
                ) {
                    var tiled = tileds_3_1.value;
                    data.tileds.push(tiled);
                }
            } catch (e_59_1) {
                e_59 = {
                    error: e_59_1,
                };
            } finally {
                try {
                    tileds_3_1 && !tileds_3_1.done && (_a = tileds_3.return) && _a.call(tileds_3);
                } finally {
                    if (e_59) throw e_59.error;
                }
            }
            var targets = this.filterHitAreaUnit(c, hitareaIdx, 2);
            var targets2 = [];
            try {
                for (
                    var targets_7 = ((e_60 = void 0), __values(targets)), targets_7_1 = targets_7.next();
                    !targets_7_1.done;
                    targets_7_1 = targets_7.next()
                ) {
                    var target = targets_7_1.value;
                    if (condition && !condition(target)) continue;
                    target.showHarmBar({
                        hp_add: -c.count_attackHarm(target, 0),
                        hit_rate: c.count_hitRate2(target),
                    });
                    targets2.push(target);
                }
            } catch (e_60_1) {
                e_60 = {
                    error: e_60_1,
                };
            } finally {
                try {
                    targets_7_1 && !targets_7_1.done && (_b = targets_7.return) && _b.call(targets_7);
                } finally {
                    if (e_60) throw e_60.error;
                }
            }
            data.targets = targets2;
        } while (false);
        return data;
    }
    checkCanUsePro(c) {
        return Model.instance().itemStore().hasProperty();
    }
    checkCanSwap(c) {
        var e_61, _a;
        var ret = false;
        do {
            if (c.type() != Config.UNIT_TYPE.MINE) break;
            var p1 = c.pos();
            var ps = Model.instance().hitareaPoints(Config.ATTACK_RANGE.BU_BING);
            try {
                for (
                    var ps_1 = ((e_61 = void 0), __values(ps)), ps_1_1 = ps_1.next();
                    !ps_1_1.done;
                    ps_1_1 = ps_1.next()
                ) {
                    var p = ps_1_1.value;
                    var c_2 = this.searchUnitByPos(p1.x + p[0], p1.y + p[1], 1);
                    if (!c_2) continue;
                    if (c_2.type() != Config.UNIT_TYPE.MINE) continue;
                    ret = true;
                }
            } catch (e_61_1) {
                e_61 = {
                    error: e_61_1,
                };
            } finally {
                try {
                    ps_1_1 && !ps_1_1.done && (_a = ps_1.return) && _a.call(ps_1);
                } finally {
                    if (e_61) throw e_61.error;
                }
            }
        } while (false);
        return ret;
    }
    checkCanSiege(c2, target) {
        var e_62, _a, e_63, _b, e_64, _c, e_65, _d;
        void 0 === target && (target = null);
        var ret = false;
        do {
            var siege = c2.unit().canSiegle();
            if (!siege) break;
            var targets = [];
            if (target) targets.push(target);
            else {
                targets = this.filterHitAreaUnit(c2, c2.hitareaIdx(), 14);
                if (targets.length < 1) break;
            }
            if (c2.control()) {
                var units = this.filterHitAreaUnit(c2, Config.ATTACK_RANGE.ALL_SCREEN, 121);
                try {
                    for (
                        var units_5 = ((e_62 = void 0), __values(units)), units_5_1 = units_5.next();
                        !units_5_1.done;
                        units_5_1 = units_5.next()
                    ) {
                        var r = units_5_1.value;
                        if (r == c2) continue;
                        try {
                            for (
                                var targets_8 = ((e_63 = void 0), __values(targets)), targets_8_1 = targets_8.next();
                                !targets_8_1.done;
                                targets_8_1 = targets_8.next()
                            ) {
                                var target_2 = targets_8_1.value;
                                if (r.isInAttackRange(target_2)) {
                                    ret = true;
                                    break;
                                }
                                if (ret) break;
                            }
                        } catch (e_63_1) {
                            e_63 = {
                                error: e_63_1,
                            };
                        } finally {
                            try {
                                targets_8_1 && !targets_8_1.done && (_b = targets_8.return) && _b.call(targets_8);
                            } finally {
                                if (e_63) throw e_63.error;
                            }
                        }
                    }
                } catch (e_62_1) {
                    e_62 = {
                        error: e_62_1,
                    };
                } finally {
                    try {
                        units_5_1 && !units_5_1.done && (_a = units_5.return) && _a.call(units_5);
                    } finally {
                        if (e_62) throw e_62.error;
                    }
                }
            } else
                try {
                    for (
                        var targets_9 = ((e_64 = void 0), __values(targets)), targets_9_1 = targets_9.next();
                        !targets_9_1.done;
                        targets_9_1 = targets_9.next()
                    ) {
                        var target_3 = targets_9_1.value;
                        var units = this.filterHitAreaUnit(target_3, target_3.hitareaIdx(), 122);
                        try {
                            for (
                                var units_6 = ((e_65 = void 0), __values(units)), units_6_1 = units_6.next();
                                !units_6_1.done;
                                units_6_1 = units_6.next()
                            ) {
                                var r = units_6_1.value;
                                if (r == c2) continue;
                                if (r.isInAttackRange(target_3)) {
                                    ret = true;
                                    break;
                                }
                                if (ret) break;
                            }
                        } catch (e_65_1) {
                            e_65 = {
                                error: e_65_1,
                            };
                        } finally {
                            try {
                                units_6_1 && !units_6_1.done && (_d = units_6.return) && _d.call(units_6);
                            } finally {
                                if (e_65) throw e_65.error;
                            }
                        }
                    }
                } catch (e_64_1) {
                    e_64 = {
                        error: e_64_1,
                    };
                } finally {
                    try {
                        targets_9_1 && !targets_9_1.done && (_c = targets_9.return) && _c.call(targets_9);
                    } finally {
                        if (e_64) throw e_64.error;
                    }
                }
        } while (false);
        return ret;
    }
    checkCanAttack(c) {
        var e_66, _a;
        var ret = false;
        do {
            if (c.unit().skill(Config.SKILL_TYPE.YUDUNG)) break;
            var data = Model.instance().hitarea(c.hitareaIdx());
            if (data.hasOwnProperty('self')) break;
            if (data.hasOwnProperty('all_screen')) {
                ret = true;
                break;
            }
            if (data.hasOwnProperty('data')) {
                var ary = data.data;
                var p = c.pos();
                var isMine = c.isMine();
                try {
                    for (
                        var ary_1 = ((e_66 = void 0), __values(ary)), ary_1_1 = ary_1.next();
                        !ary_1_1.done;
                        ary_1_1 = ary_1.next()
                    ) {
                        var p1 = ary_1_1.value;
                        var c2 = this.searchUnitByPos(p1[0] + p.x, p1[1] + p.y, 1);
                        if (!c2) continue;
                        if (isMine == c2.isMine()) continue;
                        ret = true;
                        break;
                    }
                } catch (e_66_1) {
                    e_66 = {
                        error: e_66_1,
                    };
                } finally {
                    try {
                        ary_1_1 && !ary_1_1.done && (_a = ary_1.return) && _a.call(ary_1);
                    } finally {
                        if (e_66) throw e_66.error;
                    }
                }
            }
        } while (false);
        return ret;
    }
    itemUpgradeInfo(data) {
        this.addLayer(Instance.LAYER.ItemUpgradeLayer, data);
    }
    playWeaponLevelUpAnime(c, func) {
        c.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_YI_QUAN, {
            loop: false,
            func: function () {
                c.setAction2(BattleConfg.BATTLE_ACTION.ER_CI_GONG_JI, {
                    loop: false,
                    func: function () {
                        c.defaultAction();
                        func();
                    },
                });
            },
        });
    }
    playArmorLevelUpAnime(c, func) {
        c.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_YI_QUAN, {
            func: function () {
                c.setAction2(BattleConfg.BATTLE_ACTION.FANGYU_LC, {
                    func: function () {
                        c.defaultAction();
                        func();
                    },
                });
            },
        });
    }
    checkCanMagick(c) {
        if (c.unit().skill(Config.SKILL_TYPE.YUDUNG)) return false;
        return c.magics().length > 0;
    }
    mineForceBattle(ids) {
        var e_67, _a;
        var units = [];
        try {
            for (var ids_3 = __values(ids), ids_3_1 = ids_3.next(); !ids_3_1.done; ids_3_1 = ids_3.next()) {
                var id = ids_3_1.value;
                units.push(Model.instance().unit(id));
            }
        } catch (e_67_1) {
            e_67 = {
                error: e_67_1,
            };
        } finally {
            try {
                ids_3_1 && !ids_3_1.done && (_a = ids_3.return) && _a.call(ids_3);
            } finally {
                if (e_67) throw e_67.error;
            }
        }
        Model.instance().setBattleUnits(units);
    }
    pushUnit(c) {
        this._units[c.index()] = c;
        var key = String(c.unit().id());
        this._unitSet[key] = c;
    }
    createFriend(params) {
        var e_68, _a;
        var idx = this._units.length;
        var _loop_4 = (firend) => {
            var id = firend['id'];
            var lv_add = 0;
            if (firend.hasOwnProperty('lv')) {
                lv_add = firend['lv'];
                lv_add < 0 && (lv_add = 0);
                lv_add > 50 && (lv_add = -1 * (lv_add - 50));
            }
            var arm_limit = 2;
            firend.hasOwnProperty('arm_limit') && (arm_limit = firend.arm_limit);
            var unit = Unit.createWithId(false, id, this_2._levelOffset + lv_add, arm_limit);
            var avatar = BattleUnit.countBattleAvatar(unit, Config.UNIT_TYPE.FRIEND);
            var idx2 = idx;
            idx++;
            this_2.pause();
            this_2._loadUnitRes(avatar, (res) => {
                var dir = 2;
                firend.hasOwnProperty('dir') && (dir = firend['dir']);
                var visible = true;
                firend.hasOwnProperty('hide') && (visible = 1 != firend['hide']);
                var belong = -1;
                firend.hasOwnProperty('belong') && (belong = firend.belong);
                var unit2 = BattleUnit.createWithIndex(
                    unit,
                    this,
                    idx2,
                    res,
                    avatar,
                    Config.UNIT_TYPE.FRIEND,
                    cc.v2(firend['x'], firend['y']),
                    dir,
                    visible,
                    belong,
                    false,
                );
                var ai = BattleConfg.AI.JIAN_SHOU_YUAN_DI;
                firend.hasOwnProperty('ai') && (ai = firend['ai']);
                var targetId = -1;
                firend.hasOwnProperty('targetId') && (targetId = firend['targetId']);
                var targetX = -1;
                firend.hasOwnProperty('targetX') && (targetX = firend['targetX']);
                var targetY = -1;
                firend.hasOwnProperty('targetY') && (targetY = firend['targetY']);
                unit2.setAI(ai, targetId, targetX, targetY);
                this.pushUnit(unit2);
                this.setCurUnit2(unit2);
                this.resume();
            });
        };
        var this_2 = this;
        try {
            for (
                var params_1 = __values(params), params_1_1 = params_1.next();
                !params_1_1.done;
                params_1_1 = params_1.next()
            ) {
                var firend = params_1_1.value;
                _loop_4(firend);
            }
        } catch (e_68_1) {
            e_68 = {
                error: e_68_1,
            };
        } finally {
            try {
                params_1_1 && !params_1_1.done && (_a = params_1.return) && _a.call(params_1);
            } finally {
                if (e_68) throw e_68.error;
            }
        }
    }
    _loadUnitRes(idx, func) {
        var url1 = 'Global/texture/Unit_atk/' + idx;
        var url2 = 'Global/texture/Unit_mov/' + idx;
        var url3 = 'Global/texture/Unit_spc/' + idx;
        this.loadByUrl(
            (data1) => {
                if (data1.err) return;
                this.loadByUrl(
                    (data2) => {
                        if (data2.err) return;
                        this.loadByUrl(
                            function (data3) {
                                if (data3.err) return;
                                func([data1.ret, data2.ret, data3.ret]);
                            },
                            url3,
                            cc.Texture2D,
                        );
                    },
                    url2,
                    cc.Texture2D,
                );
            },
            url1,
            cc.Texture2D,
        );
    }
    _countPos(x, y) {
        var x1 = x * Config.TITLE_SIZE;
        var y1 = y * Config.TITLE_SIZE;
        var half = Config.TITLE_SIZE / 2;
        x1 += half;
        y1 += half;
        var size = this.map.node.getContentSize();
        x1 -= size.width / 2;
        y1 -= size.height / 2;
        y1 *= -1;
        return cc.v2(x1, y1);
    }
    _countPos2(pos) {
        var x = pos.x;
        var y = pos.y;
        var size = this.map.node.getContentSize();
        y += size.height / 2;
        x += size.width / 2;
        y = size.height - y;
        x = Math.floor(x / Config.TITLE_SIZE);
        y = Math.floor(y / Config.TITLE_SIZE);
        return cc.v2(x, y);
    }
    createEnemy2(params) {
        var e_69, _a, e_70, _b, e_71, _c;
        var idx = this._units.length;
        var units2 = Model.instance().getBattleUnits();
        var ids = new Set();
        try {
            for (
                var units2_2 = __values(units2), units2_2_1 = units2_2.next();
                !units2_2_1.done;
                units2_2_1 = units2_2.next()
            ) {
                var v = units2_2_1.value;
                ids.add(v.id());
            }
        } catch (e_69_1) {
            e_69 = {
                error: e_69_1,
            };
        } finally {
            try {
                units2_2_1 && !units2_2_1.done && (_a = units2_2.return) && _a.call(units2_2);
            } finally {
                if (e_69) throw e_69.error;
            }
        }
        var units3 = Model.instance().units();
        var units = [];
        try {
            for (
                var units3_2 = __values(units3), units3_2_1 = units3_2.next();
                !units3_2_1.done;
                units3_2_1 = units3_2.next()
            ) {
                var v = units3_2_1.value;
                if (ids.has(v.id())) continue;
                units.push(v);
            }
        } catch (e_70_1) {
            e_70 = {
                error: e_70_1,
            };
        } finally {
            try {
                units3_2_1 && !units3_2_1.done && (_b = units3_2.return) && _b.call(units3_2);
            } finally {
                if (e_70) throw e_70.error;
            }
        }
        var i = 0;
        var _loop_5 = (unit) => {
            if (i >= params.length) return 'break';
            var enemy = params[i];
            i++;
            var avatar = BattleUnit.countBattleAvatar(unit, Config.UNIT_TYPE.MINE);
            this_3.pause();
            var idx2 = idx;
            idx++;
            this_3._loadUnitRes(avatar, (res) => {
                var unit2 = BattleUnit.createWithIndex(
                    unit,
                    this,
                    idx2,
                    res,
                    avatar,
                    Config.UNIT_TYPE.ENEMY,
                    cc.v2(enemy[0], enemy[1]),
                    enemy[2],
                    true,
                    -1,
                    true,
                );
                unit2.setAI(BattleConfg.AI.ZHU_DONG_CHU_JI);
                this.pushUnit(unit2);
                this.setCurUnit2(unit2);
                this.resume();
            });
        };
        var this_3 = this;
        try {
            for (
                var units_7 = __values(units), units_7_1 = units_7.next();
                !units_7_1.done;
                units_7_1 = units_7.next()
            ) {
                var unit = units_7_1.value;
                var state_2 = _loop_5(unit);
                if ('break' === state_2) break;
            }
        } catch (e_71_1) {
            e_71 = {
                error: e_71_1,
            };
        } finally {
            try {
                units_7_1 && !units_7_1.done && (_c = units_7.return) && _c.call(units_7);
            } finally {
                if (e_71) throw e_71.error;
            }
        }
    }
    createEnemy(params) {
        var e_72, _a;
        var idx = this._units.length;
        var _loop_6 = (enemy) => {
            var id = enemy['id'];
            var yj = 0;
            enemy.hasOwnProperty('yj') && (yj = enemy['yj']);
            var type = 1 == yj ? Config.UNIT_TYPE.AID : Config.UNIT_TYPE.ENEMY;
            var lv_add = 0;
            enemy.hasOwnProperty('lv') && (lv_add = enemy['lv']);
            lv_add < 0 && (lv_add = 0);
            lv_add > 50 && (lv_add = -1 * (lv_add - 50));
            var arm_limit = 2;
            enemy.hasOwnProperty('arm_limit') && (arm_limit = enemy['arm_limit']);
            var unit = Unit.createWithId(false, id, this_4._levelOffset + lv_add, arm_limit);
            var avatar = BattleUnit.countBattleAvatar(unit, type);
            this_4.pause();
            var idx2 = idx;
            idx++;
            this_4._loadUnitRes(avatar, (res) => {
                var dir = -1;
                enemy.hasOwnProperty('dir') && (dir = enemy['dir']);
                var visible = true;
                enemy.hasOwnProperty('hide') && (visible = 1 != enemy['hide']);
                var belong = -1;
                enemy.hasOwnProperty('belong') && (belong = enemy['belong']);
                var unit2 = BattleUnit.createWithIndex(
                    unit,
                    this,
                    idx2,
                    res,
                    avatar,
                    type,
                    cc.v2(enemy['x'], enemy['y']),
                    dir,
                    visible,
                    belong,
                    false,
                );
                var ai = BattleConfg.AI.JIAN_SHOU_YUAN_DI;
                enemy.hasOwnProperty('ai') && (ai = enemy['ai']);
                var targetId = -1;
                enemy.hasOwnProperty('targetId') && (targetId = enemy['targetId']);
                var targetX = 0;
                enemy.hasOwnProperty('targetX') && (targetX = enemy['targetX']);
                var targetY = 0;
                enemy.hasOwnProperty('targetY') && (targetY = enemy['targetY']);
                unit2.setAI(ai, targetId, targetX, targetY);
                this.pushUnit(unit2);
                this.setCurUnit2(unit2);
                this.resume();
            });
        };
        var this_4 = this;
        try {
            for (
                var params_2 = __values(params), params_2_1 = params_2.next();
                !params_2_1.done;
                params_2_1 = params_2.next()
            ) {
                var enemy = params_2_1.value;
                _loop_6(enemy);
            }
        } catch (e_72_1) {
            e_72 = {
                error: e_72_1,
            };
        } finally {
            try {
                params_2_1 && !params_2_1.done && (_a = params_2.return) && _a.call(params_2);
            } finally {
                if (e_72) throw e_72.error;
            }
        }
    }
    showMineunitInfo(data, func) {
        this.addLayer(Battle.LAYER.MineUnitInfoLayer, {
            func: func,
            node: data.c.node(),
            data: data,
        });
    }
    showOtherunitInfo(data, func) {
        this.addLayer(Battle.LAYER.OtherUnitInfoLayer, {
            data: data,
            func: func,
        });
    }
    setMine(index, x, y, dir, visible) {
        void 0 == this._mineFirstIdx && (this._mineFirstIdx = this._units.length);
        var index2 = index + this._mineFirstIdx;
        var _loop_7 = () => {
            this_5._flag & BATTLE_FLAG.TRAIN && (visible = true);
            var unit2 = this_5._units[index2];
            if (unit2) {
                unit2.setDirFast(dir);
                if (!visible || !this_5._isDraw) {
                    unit2.setPosFast(x, y);
                    return 'break';
                }
                unit2.setVisible(true);
                unit2.defaultAction();
                var p = this_5.findEmptyPos(unit2, unit2.pos());
                unit2.setPos(p.x, p.y);
                return 'break';
            }
            var units = Model.instance().getBattleUnits();
            if (index < units.length) {
                var unit2_1 = units[index];
                this_5.isTrain() || unit2_1.incEnter();
                var avatar_1 = BattleUnit.countBattleAvatar(unit2_1, Config.UNIT_TYPE.MINE);
                this_5.pause();
                this_5._loadUnitRes(avatar_1, (res) => {
                    var unit = BattleUnit.createWithIndex(
                        unit2_1,
                        this,
                        index2,
                        res,
                        avatar_1,
                        Config.UNIT_TYPE.MINE,
                        cc.v2(x, y),
                        dir,
                        visible,
                        -1,
                        true,
                    );
                    this.pushUnit(unit);
                    this.setCurUnit2(unit);
                    this.resume();
                });
            }
        };
        var this_5 = this;
        do {
            var state_3 = _loop_7();
            if ('break' === state_3) break;
        } while (false);
    }
    setGlobalData(maxRound, levelOffset, enemyMaster, selfMaster, weatherType, beginWeatherType) {
        this._maxRound = maxRound;
        this._levelOffset = Model.instance().averageLv() + levelOffset;
        this._enemyMaster = enemyMaster;
        this._selfMaster = selfMaster;
        this._weatherType = weatherType;
        this._weatherType += Model.instance().gvars['353'];
        switch (weatherType) {
            case 0:
                this._beginWeather = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.HAO_YU,
                ];
                break;
            case 1:
                this._beginWeather = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.HAO_YU,
                ];
                break;
            case 2:
                this._beginWeather = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.HAO_YU,
                    BattleConfg.WEATHER.HAO_YU,
                    BattleConfg.WEATHER.HAO_YU,
                ];
                break;
            case 3:
                this._beginWeather = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.HAO_YU,
                ];
                break;
            case 4:
                this._beginWeather = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.FENG,
                    BattleConfg.WEATHER.XUE,
                    BattleConfg.WEATHER.XUE,
                    BattleConfg.WEATHER.XUE,
                ];
                break;
            case 5:
                this._beginWeather = [BattleConfg.WEATHER.FENG];
                break;
            case 6:
                this._beginWeather = [BattleConfg.WEATHER.QING];
                break;
            case 7:
                this._beginWeather = [BattleConfg.WEATHER.HAO_YU];
                break;
            case 8:
                this._beginWeather = [BattleConfg.WEATHER.YIN];
                break;
            case 9:
                this._beginWeather = [BattleConfg.WEATHER.XUE];
        }
        this.setWeather(this._beginWeather[0]);
    }
    selfMasterId() {
        return this._selfMaster;
    }
    AStar2(unit, x, y, psHash, flag) {
        var e_73, _a, e_74, _b;
        void 0 === flag && (flag = 0);
        var ret;
        do {
            var list = this.AStar(unit, x, y, flag);
            if (!list) break;
            var i = 0;
            try {
                for (
                    var list_1 = ((e_73 = void 0), __values(list)), list_1_1 = list_1.next();
                    !list_1_1.done;
                    list_1_1 = list_1.next()
                ) {
                    var v = list_1_1.value;
                    if (!psHash.hasOwnProperty(v.x + '_' + v.y)) break;
                    i++;
                }
            } catch (e_73_1) {
                e_73 = {
                    error: e_73_1,
                };
            } finally {
                try {
                    list_1_1 && !list_1_1.done && (_a = list_1.return) && _a.call(list_1);
                } finally {
                    if (e_73) throw e_73.error;
                }
            }
            var p = list[Math.min(i, list.length - 1)];
            var srcPos = unit.pos();
            unit.setPosFast(p.x, p.y);
            var psAry = this.canMovePoints(unit).psAry;
            unit.setPosFast(srcPos.x, srcPos.y);
            try {
                for (
                    var psAry_6 = ((e_74 = void 0), __values(psAry)), psAry_6_1 = psAry_6.next();
                    !psAry_6_1.done;
                    psAry_6_1 = psAry_6.next()
                ) {
                    var ps = psAry_6_1.value;
                    if (this.searchUnitByPos(ps.x, ps.y, 0)) continue;
                    if (psHash.hasOwnProperty(ps.x + '_' + ps.y)) {
                        ret = cc.v2(ps.x, ps.y);
                        break;
                    }
                }
            } catch (e_74_1) {
                e_74 = {
                    error: e_74_1,
                };
            } finally {
                try {
                    psAry_6_1 && !psAry_6_1.done && (_b = psAry_6.return) && _b.call(psAry_6);
                } finally {
                    if (e_74) throw e_74.error;
                }
            }
        } while (false);
        return ret;
    }
    AStar(unit, decX, decY, flag) {
        var e_75, _a, e_76, _b;
        var ret;
        do {
            var srcX = unit.pos().x;
            var srcY = unit.pos().y;
            var dis = {};
            var openList = [
                {
                    x: srcX,
                    y: srcY,
                    total_expend: 0,
                },
            ];
            var result = [];
            var curX = void 0,
                curY = void 0;
            dis[srcX + '_' + srcY] = 1;
            var elyd = unit.unit().skill(Config.SKILL_TYPE.ELYD);
            var offset = Model.instance().hitareaPoints(Config.ATTACK_RANGE.QUN_XIONG);
            var total_expend = void 0;
            var enemy = 1 & flag;
            var isMine = unit.isMine();
            var err = 1;
            while (openList.length > 0) {
                var node = openList.shift();
                curX = node.x;
                curY = node.y;
                total_expend = node.total_expend;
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
                        var offset_1 = ((e_75 = void 0), __values(offset)), offset_1_1 = offset_1.next();
                        !offset_1_1.done;
                        offset_1_1 = offset_1.next()
                    ) {
                        var f = offset_1_1.value;
                        var x = curX + f[0];
                        var y = curY + f[1];
                        var k = x + '_' + y;
                        if (dis.hasOwnProperty(k)) continue;
                        dis[k] = 1;
                        if (x < 0 || y < 0 || x >= this._mapW || y >= this._mapH) continue;
                        var t = this.getBattleTerrain(x, y);
                        var expend = unit.getArmTerrain(t).expend;
                        if (expend >= 255) continue;
                        if (elyd)
                            do {
                                if (elyd.hasOwnProperty('terrains') && -1 == elyd.terrains.indexOf(t)) break;
                                expend = 1;
                            } while (false);
                        if (enemy) {
                            var c = this.searchUnitByPos(x, y, 1);
                            if (c && c.isMine() != isMine) continue;
                        }
                        var fnc = Math.floor((Math.abs(decX - x) + Math.abs(decY - y)) / 2) + total_expend;
                        openList.push({
                            x: x,
                            y: y,
                            fnc: fnc,
                            parent: [curX, curY],
                            total_expend: total_expend + expend,
                        });
                        n++;
                    }
                } catch (e_75_1) {
                    e_75 = {
                        error: e_75_1,
                    };
                } finally {
                    try {
                        offset_1_1 && !offset_1_1.done && (_a = offset_1.return) && _a.call(offset_1);
                    } finally {
                        if (e_75) throw e_75.error;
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
                    var result_1 = ((e_76 = void 0), __values(result)), result_1_1 = result_1.next();
                    !result_1_1.done;
                    result_1_1 = result_1.next()
                ) {
                    var r = result_1_1.value;
                    data[r.x + '_' + r.y] = r;
                }
            } catch (e_76_1) {
                e_76 = {
                    error: e_76_1,
                };
            } finally {
                try {
                    result_1_1 && !result_1_1.done && (_b = result_1.return) && _b.call(result_1);
                } finally {
                    if (e_76) throw e_76.error;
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
    allUnit() {
        var e_77, _a;
        var arys = [];
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var c = _c.value;
                c.isExist() && arys.push(c);
            }
        } catch (e_77_1) {
            e_77 = {
                error: e_77_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_77) throw e_77.error;
            }
        }
        return arys;
    }
    getFirstLiveUnit(type) {
        var e_78, _a;
        var ret;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (!unit.isExist()) continue;
                if (unit.type() != type) continue;
                ret = unit;
                break;
            }
        } catch (e_78_1) {
            e_78 = {
                error: e_78_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_78) throw e_78.error;
            }
        }
        return ret;
    }
    unit(id) {
        var unit = this._unitSet[String(id)];
        return unit;
    }
    _testUnitType(c, type) {
        var ret = false;
        switch (type) {
            case 0:
                ret = c.type() == Config.UNIT_TYPE.MINE;
                break;
            case 1:
                ret = c.type() == Config.UNIT_TYPE.FRIEND;
                break;
            case 2:
                ret = c.type() == Config.UNIT_TYPE.ENEMY;
                break;
            case 3:
                ret = c.type() == Config.UNIT_TYPE.AID;
                break;
            case 4:
                ret = c.type() <= Config.UNIT_TYPE.FRIEND;
                break;
            case 5:
                ret = c.type() >= Config.UNIT_TYPE.ENEMY;
                break;
            case 6:
                ret = true;
        }
        return ret;
    }
    searchUnitByRect(x1, y1, x2, y2, type) {
        var cs = [];
        x1 = Math.max(0, x1);
        y1 = Math.max(0, y1);
        x2 = Math.min(this._mapW, x2);
        y2 = Math.min(this._mapH, y2);
        for (var x = x1; x <= x2; x++)
            for (var y = y1; y <= y2; y++) {
                var c = this.searchUnitByPos(x, y, 0);
                if (!c) continue;
                if (!this._testUnitType(c, type)) continue;
                cs.push(c);
            }
        return cs;
    }
    checkRoundArm(c, x, y) {
        var e_79, _a;
        var ret = 0;
        do {
            var type = c.isMine();
            var val = this.searchUnitByPos(x, y, 1);
            if (val) {
                if (val.isMine() != type) {
                    ret |= ROUND_FLAG.ENEMY;
                    break;
                }
                ret |= ROUND_FLAG.FRIEND;
            }
            var offset = Model.instance().hitareaPoints(Config.ATTACK_RANGE.QUN_XIONG);
            try {
                for (
                    var offset_2 = ((e_79 = void 0), __values(offset)), offset_2_1 = offset_2.next();
                    !offset_2_1.done;
                    offset_2_1 = offset_2.next()
                ) {
                    var p = offset_2_1.value;
                    var val_1 = this.searchUnitByPos(x + p[0], y + p[1], 1);
                    if (!val_1) continue;
                    if (val_1.isMine() != type) {
                        ret |= ROUND_FLAG.ENEMY_NEAR;
                        break;
                    }
                }
            } catch (e_79_1) {
                e_79 = {
                    error: e_79_1,
                };
            } finally {
                try {
                    offset_2_1 && !offset_2_1.done && (_a = offset_2.return) && _a.call(offset_2);
                } finally {
                    if (e_79) throw e_79.error;
                }
            }
        } while (false);
        return ret;
    }
    isLose() {
        return 0 != (this._flag & BATTLE_FLAG.LOSE);
    }
    canMovePoints(unit) {
        var e_80, _a;
        var ret = [];
        var dis = {};
        do {
            if (unit.isMaBi()) break;
            var unit2 = unit.unit();
            var srcX = unit.pos().x;
            var srcY = unit.pos().y;
            var open = [];
            var curMove = unit.mov_final();
            var key = srcX + '_' + srcY;
            dis[key] = curMove;
            ret.push(unit.pos());
            var dis2 = {};
            var curX = srcX;
            var curY = srcY;
            var elyd = unit2.skill(Config.SKILL_TYPE.ELYD);
            var tjyd = unit2.skill(Config.SKILL_TYPE.TJYD);
            while (true) {
                var pp = 0;
                if (curMove > 0) {
                    var offset = Model.instance().hitareaPoints(Config.ATTACK_RANGE.QUN_XIONG);
                    try {
                        for (
                            var offset_3 = ((e_80 = void 0), __values(offset)), offset_3_1 = offset_3.next();
                            !offset_3_1.done;
                            offset_3_1 = offset_3.next()
                        ) {
                            var f = offset_3_1.value;
                            var x = curX + f[0];
                            var y = curY + f[1];
                            if (x < 0 || y < 0 || x >= this._mapW || y >= this._mapH) continue;
                            var t = this.getBattleTerrain(x, y);
                            var expend = unit.getArmTerrain(t).expend;
                            if (255 == expend) continue;
                            if (elyd)
                                do {
                                    if (elyd.hasOwnProperty('terrains') && -1 == elyd.terrains.indexOf(t)) break;
                                    expend = 1;
                                } while (false);
                            if (curMove < expend) continue;
                            var k_1 = x + '_' + y;
                            var cmv = curMove - expend;
                            if (dis.hasOwnProperty(k_1) && cmv <= dis[k_1]) continue;
                            var flag = this.checkRoundArm(unit, x, y);
                            if (flag & ROUND_FLAG.ENEMY) continue;
                            tjyd || (flag & ROUND_FLAG.ENEMY_NEAR && (cmv = 0));
                            dis[k_1] = cmv;
                            open.push([x, y, cmv, [curX, curY]]);
                            pp++;
                        }
                    } catch (e_80_1) {
                        e_80 = {
                            error: e_80_1,
                        };
                    } finally {
                        try {
                            offset_3_1 && !offset_3_1.done && (_a = offset_3.return) && _a.call(offset_3);
                        } finally {
                            if (e_80) throw e_80.error;
                        }
                    }
                }
                if (0 == pp && 0 == open.length) break;
                var p = open.shift();
                curX = p[0];
                curY = p[1];
                curMove = p[2];
                var k = curX + '_' + curY;
                if (!dis2.hasOwnProperty(k)) {
                    dis2[k] = true;
                    ret.push({
                        x: curX,
                        y: curY,
                        parent: p[3],
                    });
                }
            }
        } while (false);
        return {
            psAry: ret,
            psHash: dis,
        };
    }
    setUnitStatus(x, y, w, h, fightCamp, attr) {
        var e_81, _a, e_82, _b;
        do {
            var ary = this.searchUnitByRect(x, y, w, h, fightCamp);
            if (ary.length < 1) break;
            ary.length > 0 && this.sortUnits(ary);
            var states = [];
            var hp = 0;
            var mp = 0;
            try {
                for (
                    var attr_1 = ((e_81 = void 0), __values(attr)), attr_1_1 = attr_1.next();
                    !attr_1_1.done;
                    attr_1_1 = attr_1.next()
                ) {
                    var vs = attr_1_1.value;
                    var k = vs[0];
                    var v = vs[1];
                    if (k <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS) {
                        states.push({
                            state: k,
                            lift: v,
                        });
                        continue;
                    }
                    if (k <= BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS) {
                        states.push({
                            state: k,
                            remove: !v,
                        });
                        continue;
                    }
                    if (k == BattleConfg.BATTLE_UNIT_STATUS.HP) {
                        hp = v;
                        continue;
                    }
                    if (k == BattleConfg.BATTLE_UNIT_STATUS.MP) {
                        mp = v;
                        continue;
                    }
                }
            } catch (e_81_1) {
                e_81 = {
                    error: e_81_1,
                };
            } finally {
                try {
                    attr_1_1 && !attr_1_1.done && (_a = attr_1.return) && _a.call(attr_1);
                } finally {
                    if (e_81) throw e_81.error;
                }
            }
            var charinfo = {};
            try {
                for (
                    var ary_2 = ((e_82 = void 0), __values(ary)), ary_2_1 = ary_2.next();
                    !ary_2_1.done;
                    ary_2_1 = ary_2.next()
                ) {
                    var c = ary_2_1.value;
                    states.length > 0 && ControlScript.setCharInfoBykey(charinfo, c, 'states', states);
                    if (0 != hp) {
                        ControlScript.setCharInfoBykey(charinfo, c, 'hp', c.hp_cur());
                        c.addHpCur(hp);
                    }
                    if (0 != mp) {
                        ControlScript.setCharInfoBykey(charinfo, c, 'mp', c.mp_cur());
                        c.addMpCur(mp);
                    }
                }
            } catch (e_82_1) {
                e_82 = {
                    error: e_82_1,
                };
            } finally {
                try {
                    ary_2_1 && !ary_2_1.done && (_b = ary_2.return) && _b.call(ary_2);
                } finally {
                    if (e_82) throw e_82.error;
                }
            }
            if (charinfo.hasOwnProperty('index')) {
                this.pause();
                var helper = createCoroutine();
                ControlScript.jiesuan(helper);
                helper.next({
                    delegate: this,
                    datas: charinfo,
                    helper: helper,
                    func: this.resume.bind(this),
                });
            }
        } while (false);
    }
    meff(p, idx, func, func2) {
        var info = Manager.getManager().getMeff(idx - 1);
        func && this.playSoundEffect(100 + info[MEFF.SOUND]);
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                var texture = data.ret;
                var node2 = new cc.Node();
                node2.name = 'meff';
                node2.parent = this.map.node;
                node2.zIndex = 1e3;
                node2.setContentSize(cc.size(Config.TITLE_SIZE, Config.TITLE_SIZE));
                node2.setAnchorPoint(0.5, 0.5);
                var sprite = node2.addComponent(cc.Sprite);
                sprite.sizeMode = cc.Sprite.SizeMode.TRIMMED;
                var w = info[MEFF.FRAME_W];
                var h = info[MEFF.FRAME_H];
                node2.position = p;
                func && this._contains(this.convertToWorldSpaceAR(node2));
                var frames = [];
                var frame2 = info[MEFF.FRAME];
                var showN = info[MEFF.SHOW_N];
                var total = 1 == info[MEFF.DELAY] ? 24 : 12;
                var frame_time = 1 / total;
                var position = [];
                var opacity = [];
                var props = {
                    opacity: opacity,
                    position: position,
                };
                var events;
                var now = 0;
                var lastIdx = -1;
                for (var y = 0; y < showN; y++) {
                    var finfo = frame2[y];
                    var idx_1 = finfo[MEFF_FRAME.IDX];
                    if (lastIdx != idx_1) {
                        lastIdx == idx_1;
                        var y1 = idx_1 * h;
                        var sf = new cc.SpriteFrame(texture, cc.rect(0, y1, w, h));
                        frames.push(sf);
                    }
                    position.push({
                        frame: now,
                        value: [p.x + finfo[MEFF_FRAME.X], p.y - finfo[MEFF_FRAME.Y], 0],
                        curve: 'constant',
                    });
                    opacity.push({
                        frame: now,
                        value: ((finfo[MEFF_FRAME.ALPHA] + 24) / 32) * 255,
                        curve: 'constant',
                    });
                    0 != finfo[MEFF_FRAME.KEY] &&
                        (events ||
                            (events = [
                                {
                                    frame: now,
                                    func: '__hitFrame',
                                    params: [],
                                },
                            ]));
                    now += frame_time;
                }
                var anime = node2.addComponent(cc.Animation);
                var clip = cc.AnimationClip.createWithSpriteFrames(frames, total);
                clip.name = 'anime';
                clip.speed = 1.5;
                clip.wrapMode = cc.WrapMode.Normal;
                clip.curveData.props = props;
                events && (clip.events = events);
                anime.addClip(clip);
                func2 &&
                    (anime['__hitFrame'] = function () {
                        func2();
                    });
                anime.once(cc.Animation.EventType.FINISHED, function () {
                    node2.destroy();
                    func && func();
                });
                anime.play('anime');
            },
            'Global/texture/Meff/Meff_' + idx + '-1',
            cc.Texture2D,
        );
    }
    showNodes(nodes, visible) {
        var e_83, _a;
        try {
            for (
                var nodes_1 = __values(nodes), nodes_1_1 = nodes_1.next();
                !nodes_1_1.done;
                nodes_1_1 = nodes_1.next()
            ) {
                var node = nodes_1_1.value;
                node.active = visible;
            }
        } catch (e_83_1) {
            e_83 = {
                error: e_83_1,
            };
        } finally {
            try {
                nodes_1_1 && !nodes_1_1.done && (_a = nodes_1.return) && _a.call(nodes_1);
            } finally {
                if (e_83) throw e_83.error;
            }
        }
    }
    destoryNodes(nodes) {
        while (nodes.length > 0) {
            var node = nodes.shift();
            if (node.hasOwnProperty('tag2')) {
                var flag = node['tag2'];
                var key = String(flag);
                var nodePool = void 0;
                if (this._nodePool.hasOwnProperty(key)) nodePool = this._nodePool[key];
                else {
                    nodePool = new cc.NodePool();
                    this._nodePool[key] = nodePool;
                }
                node.active = false;
                nodePool.put(node);
            } else node.destroy();
        }
    }
    hideUnitAttackInfo(ary) {
        for (var key in ary) {
            var c = ary[key];
            c.hideHarmInfo();
        }
    }
    weather() {
        return this._weather;
    }
    setWeather(w) {
        if (this._weather == w) return;
        this._weather = w;
        this.dispatchEvent('WEATHER_CHANGE', w);
    }
    showMagickLayer(c, func) {
        this.addLayer(Battle.LAYER.MagickListLayer, {
            c: c,
            weather: this._weather,
            fn: function (val) {
                func(val);
            },
        });
    }
    showUseProperty(c, func) {
        this.addLayer(Battle.LAYER.UsePropertyLayer, {
            func: func,
            data: {
                c: c,
            },
        });
    }
    count_exp(src, target) {
        var ret = 8;
        var lv1 = src.unit().lv();
        var lv2 = target.unit().lv();
        var v = Math.abs(lv2 - lv1);
        lv2 >= lv1 ? (ret += Math.max(1, 2 * v)) : (ret = Math.max(1, ret - v));
        if (target.isDeath()) {
            ret *= 4;
            target.unit().id() == this._enemyMaster && (ret *= 2);
        }
        return ret;
    }
    count_skill(src, target) {
        var ret = 10;
        var lv1 = src.unit().lv();
        var lv2 = target.unit().lv();
        ret = lv1 <= lv2 ? 20 : 15;
        return ret;
    }
    count_wqExp(src, target, harm) {
        var ret = 1;
        if (0 != harm) {
            var lv1 = src.unit().lv();
            var lv2 = target.unit().lv();
            ret = lv1 <= lv2 ? 3 : 2;
        }
        return ret;
    }
    count_hjExp(src, target, harm) {
        var ret = 1;
        if (0 != harm) {
            var lv1 = src.unit().lv();
            var lv2 = target.unit().lv();
            ret = lv1 <= lv2 ? 4 : 3;
        }
        return ret;
    }
    lose() {
        this._flag |= BATTLE_FLAG.LOSE;
        var id = this._selfMaster;
        if (-1 != id) {
            var c = this.unit(id);
            c && c.isExist() && c.hide(BattleConfg.HIDE_TYPE.SI_WANG);
        }
    }
    playMagicMeff(x, y, idx, arg0) {
        do {
            if (idx < 100) {
                this.pause();
                var ps = this.turnPos(x, y);
                this.meff(
                    ps,
                    idx,
                    () => {
                        this.resume();
                    },
                    null,
                );
                break;
            }
        } while (false);
    }
    MCall(idx, pos, callback) {
        var url = 'data/Mcall/Mcall' + idx;
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                var framesData = data.ret.json;
                var count = framesData.count;
                var pictures = [];
                for (var i = 0; i < count; i++) {
                    var url_1 = 'Global/texture/Mcall/Mcall' + idx + '_' + (i + 1) + '-1';
                    this.loadByUrl(
                        (data) => {
                            if (data.err) return;
                            pictures.push(data.ret);
                            if (pictures.length == count) {
                                pictures.sort(function (a, b) {
                                    var n1 = a['_name'];
                                    var n2 = b['_name'];
                                    var nn1 = Number(n1.substring(n1.lastIndexOf('_') + 1, n1.lastIndexOf('-')));
                                    var nn2 = Number(n2.substring(n2.lastIndexOf('_') + 1, n2.lastIndexOf('-')));
                                    return nn1 - nn2;
                                });
                                var node2 = new cc.Node();
                                node2.name = 'MCall';
                                var w = framesData.width;
                                var h = framesData.height;
                                node2.parent = this.node.parent;
                                node2.zIndex = 1e3;
                                node2.setContentSize(cc.size(2 * w, 2 * h));
                                node2.setAnchorPoint(0.5, 0.5);
                                var sprite = node2.addComponent(cc.Sprite);
                                sprite.setMaterial(0, cc.Material.create(this.filterColor));
                                sprite.sizeMode = cc.Sprite.SizeMode.CUSTOM;
                                sprite.trim = false;
                                node2.position = pos;
                                var frames = [];
                                var frame2 = framesData.frames;
                                var showN = framesData.count;
                                var total = 24;
                                var frame_time = 1 / total;
                                var position = [];
                                var opacity = [];
                                var props = {
                                    opacity: opacity,
                                    position: position,
                                };
                                var now = 0;
                                for (var y = 0; y < showN; y++) {
                                    var finfo = frame2[y];
                                    var sf = pictures[finfo.idx];
                                    frames.push(sf);
                                    position.push({
                                        frame: now,
                                        value: [pos.x + 2 * finfo.x, pos.y - 2 * finfo.y, 0],
                                        curve: 'constant',
                                    });
                                    opacity.push({
                                        frame: now,
                                        value: ((finfo.arg2 + 0) / 16) * 255,
                                        curve: 'constant',
                                    });
                                    now += frame_time;
                                }
                                var animation = node2.addComponent(cc.Animation);
                                var clip = cc.AnimationClip.createWithSpriteFrames(frames, total);
                                clip.name = 'anime';
                                clip.wrapMode = cc.WrapMode.Normal;
                                clip.curveData.props = props;
                                animation.addClip(clip);
                                this.playSoundEffect(100 + framesData.sound);
                                animation.once(cc.Animation.EventType.FINISHED, function () {
                                    animation.node.destroy();
                                    callback && callback();
                                });
                                animation.play('anime');
                            }
                        },
                        url_1,
                        cc.SpriteFrame,
                    );
                }
            },
            url,
            cc.JsonAsset,
        );
    }
    showUnitInfo(c) {
        this.addLayer(Battle.LAYER.BattleUnitInfoLayer, {
            unit: c,
        });
    }
    notify(lv, info, force) {
        void 0 === force && (force = true);
        do {
            if (!force && !this.enableNotify) break;
            var lv2 = this.m_ud.getIntegerForKey('NOTIFY_LV', 1);
            if (lv - 1 < lv2) break;
            this.dispatchEvent('NOTICE_MSG', {
                txt: info,
            });
        } while (false);
    }
    winTest() {
        var e_84, _a, e_85, _b;
        var ret = true;
        do {
            var id = this._enemyMaster;
            if (-1 != id) {
                try {
                    for (var _c = ((e_84 = void 0), __values(this._units)), _d = _c.next(); !_d.done; _d = _c.next()) {
                        var c = _d.value;
                        if (c.unit().id() != id) continue;
                        ret = !c.isExist();
                        break;
                    }
                } catch (e_84_1) {
                    e_84 = {
                        error: e_84_1,
                    };
                } finally {
                    try {
                        _d && !_d.done && (_a = _c.return) && _a.call(_c);
                    } finally {
                        if (e_84) throw e_84.error;
                    }
                }
                break;
            }
            try {
                for (var _e = ((e_85 = void 0), __values(this._units)), _f = _e.next(); !_f.done; _f = _e.next()) {
                    var c = _f.value;
                    if (!c.isMine(true) && c.visible()) {
                        ret = false;
                        break;
                    }
                }
            } catch (e_85_1) {
                e_85 = {
                    error: e_85_1,
                };
            } finally {
                try {
                    _f && !_f.done && (_b = _e.return) && _b.call(_e);
                } finally {
                    if (e_85) throw e_85.error;
                }
            }
        } while (false);
        return ret;
    }
    loseTest() {
        var e_86, _a;
        var ret = true;
        do {
            if (this._round > this._maxRound) {
                this.pause();
                this.info2('因战斗时间过长，撤退', this.resume.bind(this));
                break;
            }
            var id = this._selfMaster;
            if (-1 != id) {
                ret = this.unit(id).isDeath();
                break;
            }
            try {
                for (var _b = ((e_86 = void 0), __values(this._units)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var c = _c.value;
                    if (c.type(true) == Config.UNIT_TYPE.MINE && !c.isDeath()) {
                        ret = false;
                        break;
                    }
                }
            } catch (e_86_1) {
                e_86 = {
                    error: e_86_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_86) throw e_86.error;
                }
            }
        } while (false);
        return ret;
    }
    setWinCondition(info, rects) {
        void 0 === rects && (rects = void 0);
        this._winConditions = {
            txt: info,
        };
        rects && (this._winConditions.rects = rects);
    }
    say(txt) {
        this.pause();
        '&' == txt.charAt(0)
            ? this.addLayer(Battle.LAYER.SayLayer, {
                  fn: this.resume.bind(this),
                  txt: txt,
              })
            : this.info2(txt, this.resume.bind(this));
    }
    talk(id1, id2, txt) {
        txt = '&' + id1 + '\n' + txt;
        this.pause();
        this.addLayer(Battle.LAYER.SayLayer, {
            fn: this.resume.bind(this),
            txt: txt,
            flag: BattleConfg.SAY_FLAG.CENTER | BattleConfg.SAY_FLAG.CAN_CLOSE,
        });
    }
    showWinCondition(info) {
        this.pause();
        this.addLayer(Battle.LAYER.WinConditionsLayer, {
            txt: info,
            fn: this.resume.bind(this),
            round: this._maxRound,
        });
    }
    round() {
        return this._round;
    }
    startOper() {
        this._startOper = true;
    }
    setAI(x1, y1, x2, y2, fightCamp, ai, followId, targetX, targetY) {
        var e_87, _a;
        void 0 === followId && (followId = -1);
        void 0 === targetX && (targetX = 0);
        void 0 === targetY && (targetY = 0);
        do {
            var ary = [];
            for (var i = x1; i <= x2; i++)
                for (var j = y1; j <= y2; j++) {
                    var c1 = this.searchUnitByPos(i, j, 1);
                    if (!c1) continue;
                    switch (fightCamp) {
                        case 0:
                            if (c1.type() != Config.UNIT_TYPE.MINE) continue;
                            ary.push(c1);
                            break;
                        case 1:
                            if (c1.type() != Config.UNIT_TYPE.FRIEND) continue;
                            ary.push(c1);
                            break;
                        case 2:
                            if (c1.type() != Config.UNIT_TYPE.ENEMY) continue;
                            ary.push(c1);
                            break;
                        case 3:
                            if (c1.type() != Config.UNIT_TYPE.AID) continue;
                            ary.push(c1);
                            break;
                        case 4:
                            if (!c1.isMine()) continue;
                            ary.push(c1);
                            break;
                        case 5:
                            if (c1.isMine()) continue;
                            ary.push(c1);
                            break;
                        case 6:
                            ary.push(c1);
                    }
                }
            try {
                for (
                    var ary_3 = ((e_87 = void 0), __values(ary)), ary_3_1 = ary_3.next();
                    !ary_3_1.done;
                    ary_3_1 = ary_3.next()
                ) {
                    var c = ary_3_1.value;
                    c.setAI(ai, followId, targetX, targetY);
                }
            } catch (e_87_1) {
                e_87 = {
                    error: e_87_1,
                };
            } finally {
                try {
                    ary_3_1 && !ary_3_1.done && (_a = ary_3.return) && _a.call(ary_3);
                } finally {
                    if (e_87) throw e_87.error;
                }
            }
        } while (false);
    }
    _filterUnit(cs, id2) {
        var e_88, _a;
        var ret;
        try {
            for (var cs_2 = __values(cs), cs_2_1 = cs_2.next(); !cs_2_1.done; cs_2_1 = cs_2.next()) {
                var c = cs_2_1.value;
                if (!c.visible()) continue;
                var id = id2;
                if (id >= 1024 && id <= 1027) {
                    var succ = false;
                    id -= 1024;
                    0 == id
                        ? (succ = true)
                        : 1 == id
                          ? c.isMine() && (succ = true)
                          : 2 == id
                            ? c.isMine() || (succ = true)
                            : 3 == id && c == this._cur_unit['3'] && (succ = true);
                    if (succ) {
                        this._cur_unit[String(id)] = c;
                        ret = c;
                        break;
                    }
                    continue;
                }
                if (c.unit().id() == id) {
                    ret = c;
                    break;
                }
            }
        } catch (e_88_1) {
            e_88 = {
                error: e_88_1,
            };
        } finally {
            try {
                cs_2_1 && !cs_2_1.done && (_a = cs_2.return) && _a.call(cs_2);
            } finally {
                if (e_88) throw e_88.error;
            }
        }
        return ret;
    }
    getItem(item, push_store, id, action) {
        void 0 === push_store && (push_store = true);
        void 0 === id && (id = 0);
        void 0 === action && (action = BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
        GLoger.debug('getItem', 1, push_store);
        var _loop_8 = () => {
            push_store && Model.instance().itemStore().push(item);
            if (action < 0 || id < 0) return 'break';
            if (action > 0) {
                var c_3 = this_6.unit(id);
                if (!c_3) return 'break';
                this_6.pause();
                this_6.centerUnit(c_3);
                c_3.setAction2(action, {
                    func: () => {
                        this.loadByUrl(
                            (data) => {
                                if (data.err) return;
                                this.playSoundEffect(Config.SOUND_INDEX.GET_ITEM);
                                var node = new cc.Node();
                                node.parent = this.map.node;
                                node.zIndex = 1e3;
                                var p = c_3.finalPos();
                                p.y -= 8;
                                node.position = p;
                                node.setContentSize(Config.TITLE_SIZE, Config.TITLE_SIZE);
                                var s = node.addComponent(cc.Sprite);
                                s.spriteFrame = data.ret;
                                var tween = cc.tween(node);
                                tween.by(0.3, {
                                    x: 0,
                                    y: 16,
                                });
                                tween.delay(0.5);
                                tween
                                    .call((sender) => {
                                        c_3.defaultAction();
                                        sender.destroy();
                                        this.info2('得到了' + item.name() + '!', () => {
                                            this.resume();
                                        });
                                    })
                                    .start();
                            },
                            'Global/texture/Item/' + item.icon() + '-1',
                            cc.SpriteFrame,
                        );
                    },
                });
            }
        };
        var this_6 = this;
        do {
            var state_4 = _loop_8();
            if ('break' === state_4) break;
        } while (false);
    }
    resumeCtrl() {
        var e_89, _a;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (!unit.isExist()) continue;
                if (!unit.isAction()) continue;
                unit.setStateRound({
                    state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                    remove: true,
                });
                unit.defaultAction();
            }
        } catch (e_89_1) {
            e_89 = {
                error: e_89_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_89) throw e_89.error;
            }
        }
    }
    reward(money, rewards, end) {
        var e_90, _a;
        void 0 === end && (end = 0);
        var val = Model.instance().getGVars(352);
        val && (money *= 1.4);
        money += 600 * (this._maxRound - this._round);
        Model.instance().addMoney(money);
        if (rewards)
            try {
                for (
                    var rewards_1 = __values(rewards), rewards_1_1 = rewards_1.next();
                    !rewards_1_1.done;
                    rewards_1_1 = rewards_1.next()
                ) {
                    var item = rewards_1_1.value;
                    Model.instance().itemStore().push(item);
                }
            } catch (e_90_1) {
                e_90 = {
                    error: e_90_1,
                };
            } finally {
                try {
                    rewards_1_1 && !rewards_1_1.done && (_a = rewards_1.return) && _a.call(rewards_1);
                } finally {
                    if (e_90) throw e_90.error;
                }
            }
        this.pause();
        this.addLayer(Battle.LAYER.RewardLayer, {
            money: money,
            items: rewards,
            end: 1 == end,
            func: () => {
                this.resume();
            },
        });
    }
    isNear(id1, id2, type) {
        var e_91, _a, e_92, _b;
        var ret = false;
        do {
            var c1 = this.unit(id1);
            if (!c1) break;
            if (!c1.isExist()) break;
            var p1 = c1.pos();
            var offset = Model.instance().hitareaPoints(
                type ? Config.ATTACK_RANGE.BU_BING : Config.ATTACK_RANGE.QUN_XIONG,
            );
            if (id2 < 1024) {
                try {
                    for (
                        var offset_4 = ((e_91 = void 0), __values(offset)), offset_4_1 = offset_4.next();
                        !offset_4_1.done;
                        offset_4_1 = offset_4.next()
                    ) {
                        var p = offset_4_1.value;
                        var x = p1.x + p[0];
                        var y = p1.y + p[1];
                        var c = this.searchUnitByPos(x, y, 1);
                        if (!c) continue;
                        if (c.unit().id() != id2) continue;
                        ret = true;
                        break;
                    }
                } catch (e_91_1) {
                    e_91 = {
                        error: e_91_1,
                    };
                } finally {
                    try {
                        offset_4_1 && !offset_4_1.done && (_a = offset_4.return) && _a.call(offset_4);
                    } finally {
                        if (e_91) throw e_91.error;
                    }
                }
                break;
            }
            id2 -= 1024;
            try {
                for (
                    var offset_5 = ((e_92 = void 0), __values(offset)), offset_5_1 = offset_5.next();
                    !offset_5_1.done;
                    offset_5_1 = offset_5.next()
                ) {
                    var p = offset_5_1.value;
                    var x = p1.x + p[0];
                    var y = p1.y + p[1];
                    var c = this.searchUnitByPos(x, y, 1);
                    if (!c) continue;
                    switch (id2) {
                        case 1:
                            if (!c.isMine()) continue;
                            break;
                        case 2:
                            if (c.isMine()) continue;
                    }
                    ret = true;
                    break;
                }
            } catch (e_92_1) {
                e_92 = {
                    error: e_92_1,
                };
            } finally {
                try {
                    offset_5_1 && !offset_5_1.done && (_b = offset_5.return) && _b.call(offset_5);
                } finally {
                    if (e_92) throw e_92.error;
                }
            }
        } while (false);
        return ret;
    }
    totalRectUnit(fightCamp, x, y, x2, y2) {
        var e_93, _a;
        var count = 0;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (!unit.visible()) continue;
                if (!this._testUnitType(unit, fightCamp)) continue;
                var sx = unit.x();
                var sy = unit.y();
                if (!(sx >= x && sy >= y && sx <= x2 && sy <= y2)) continue;
                count++;
            }
        } catch (e_93_1) {
            e_93 = {
                error: e_93_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_93) throw e_93.error;
            }
        }
        return count;
    }
    totalUnit(fightCamp) {
        var e_94, _a;
        var count = 0;
        try {
            for (var _b = __values(this._units), _c = _b.next(); !_c.done; _c = _b.next()) {
                var unit = _c.value;
                if (!unit.visible()) continue;
                if (!this._testUnitType(unit, fightCamp)) continue;
                count++;
            }
        } catch (e_94_1) {
            e_94 = {
                error: e_94_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_94) throw e_94.error;
            }
        }
        return count;
    }
    startFight(id1, id2) {
        var c1 = this.unit(id1);
        this.setCurUnit2(c1);
        var c2 = this.unit(id2);
        this.setCurUnit2(c2);
        this.playBackgroundSound(Config.BG_SOUND_IDX.ENTER_DANTIAO);
        this.pause();
        this.addLayer(Battle.LAYER.FightLayer, {
            c1: c1,
            c2: c2,
            func: () => {
                this.scriptPush(this.getLayer(Battle.LAYER.FightLayer));
                this.resume();
            },
        });
        return null;
    }
    filterHitAreaUnit(target, hitarea_idx, flag) {
        var e_95, _a, e_96, _b;
        var ret = [];
        var hitarea = Model.instance().hitarea(hitarea_idx);
        var units;
        do {
            if (hitarea.hasOwnProperty('all_screen') && hitarea.all_screen) {
                units = this._units;
                break;
            }
            units = [];
            var ids = new Set();
            if (!(hitarea.hasOwnProperty('self') && hitarea.self)) {
                var x = target.x();
                var y = target.y();
                try {
                    for (var _c = ((e_95 = void 0), __values(hitarea.data)), _d = _c.next(); !_d.done; _d = _c.next()) {
                        var p = _d.value;
                        var unit = this.searchUnitByPos(x + p[0], y + p[1], 0);
                        if (!unit) continue;
                        units.push(unit);
                        ids.add(unit.unit().id());
                    }
                } catch (e_95_1) {
                    e_95 = {
                        error: e_95_1,
                    };
                } finally {
                    try {
                        _d && !_d.done && (_a = _c.return) && _a.call(_c);
                    } finally {
                        if (e_95) throw e_95.error;
                    }
                }
            }
            128 & flag && !ids.has(target.unit().id()) && units.push(target);
        } while (false);
        var isMine = target.isMine();
        try {
            for (
                var units_8 = __values(units), units_8_1 = units_8.next();
                !units_8_1.done;
                units_8_1 = units_8.next()
            ) {
                var unit = units_8_1.value;
                if (1 & flag && unit.isMine() != isMine) continue;
                if (2 & flag && unit.isMine() == isMine) continue;
                if (8 & flag && !unit.isExist()) continue;
                if (16 & flag && unit.isAction()) continue;
                if (32 & flag && !unit.unit().canSiegle()) continue;
                if (64 & flag && unit.isHunLuan()) continue;
                ret.push(unit);
                if (4 & flag) break;
            }
        } catch (e_96_1) {
            e_96 = {
                error: e_96_1,
            };
        } finally {
            try {
                units_8_1 && !units_8_1.done && (_b = units_8.return) && _b.call(units_8);
            } finally {
                if (e_96) throw e_96.error;
            }
        }
        return ret;
    }
    findEmptyPos(c2, p7) {
        var e_97, _a;
        var ret;
        do {
            var c = void 0;
            if (!this._tempPs) {
                this._tempPs = [];
                for (var y = -5; y <= 5; y++)
                    for (var x = -5; x <= 5; x++) this._tempPs.push([x, y, Math.abs(x) + Math.abs(y)]);
                this._tempPs.sort(function (a, b) {
                    return a[2] - b[2];
                });
            }
            try {
                for (var _b = ((e_97 = void 0), __values(this._tempPs)), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var p = _c.value;
                    var x2 = p7.x + p[0];
                    var y2 = p7.y + p[1];
                    if (!(x2 >= 0 && y2 >= 0 && x2 < this._mapW && y2 < this._mapH)) continue;
                    var expend = c2.getArmTerrain(this.getBattleTerrain(x2, y2)).expend;
                    if (255 == expend) continue;
                    c = this.searchUnitByPos(x2, y2, 0);
                    if (c && c != c2) continue;
                    ret = cc.v2(x2, y2);
                    break;
                }
            } catch (e_97_1) {
                e_97 = {
                    error: e_97_1,
                };
            } finally {
                try {
                    _c && !_c.done && (_a = _b.return) && _a.call(_b);
                } finally {
                    if (e_97) throw e_97.error;
                }
            }
        } while (false);
        return ret;
    }
    say4(txt, func) {
        this.addLayer(Battle.LAYER.SayLayer, {
            fn: func,
            txt: txt,
        });
    }
    initFight(flag) {
        void 0 === flag && (flag = 0);
        this.addLayer(Battle.LAYER.MiniMapLayer);
        this.addLayer(Battle.LAYER.NoticeInfoLayer);
        this.addLayer(Battle.LAYER.BattleInitLayer, flag);
    }
    setRectUnitHide(x, y, w, h, fightCamp, flag) {
        void 0 === flag && (flag = 0);
        var ary = this.searchUnitByRect(x, y, w, h, fightCamp);
        ary.length > 1 && this.sortUnits(ary);
        if (ary.length < 1) return;
        this.pause();
        var helper = createCoroutine();
        ControlScript.ctrlUnitHide(helper);
        helper.next({
            delegate: this,
            units: ary,
            helper: helper,
            flag: flag,
            func: this.resume.bind(this),
        });
    }
    switchWeather(newWeather, func) {
        this.addLayer(Battle.LAYER.MenuLayer, {
            round: this._round,
            max_round: this._maxRound,
            weather: this._weather,
            switch_weather: newWeather,
            fn: func,
        });
        this.setWeather(newWeather);
        switch (newWeather) {
            case BattleConfg.WEATHER.QING:
                this.notify(1, '晴天：法术恢复HP附加20%');
                break;
            case BattleConfg.WEATHER.YIN:
                this.notify(1, '阴天：中毒状态扣血增加5%');
                break;
            case BattleConfg.WEATHER.FENG:
                this.notify(1, '风天：移动力-1');
                break;
            case BattleConfg.WEATHER.HAO_YU:
                this.notify(
                    1,
                    '雨天：移动力-1，地形效果-5%，下限90',
                );
                break;
            case BattleConfg.WEATHER.XUE:
                this.notify(1, '雪天：法术恢复HP降低20%');
        }
    }
    @property(cc.Sprite)
    map: any;
    @property(cc.SpriteFrame)
    areas: any;
    @property(cc.ParticleAsset)
    partic: any;
    @property(cc.SpriteFrame)
    particImg: any;
    @property(cc.EffectAsset)
    filterColor: any;
    @property(cc.Material)
    heighLight: any;
    @property(cc.Material)
    defMater: any;
    @property(cc.SpriteFrame)
    hpbars: any;
    @property(cc.JsonAsset)
    chuan: any;
    @property(cc.Texture2D)
    chuan_atlas: any;
    @property(cc.JsonAsset)
    BRAnime: any;
    @property(cc.SpriteFrame)
    qipao: any;
}
export default BattleLayer;
