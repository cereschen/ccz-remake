import Model from './Model';
import BattleUnit from './BattleUnit';
import Battle from './Battle';
import './Config';
import Instance from './Instance';
import Item from './Item';
import Tool from './Tool';
import * as BattleConfg from './BattleConfg';
import * as Config from './Config';
import { createCoroutine } from './CoroutineHelper';
var __generator =
    (this && this.__generator) ||
    function (thisArg, body) {
        var _ = {
                label: 0,
                sent: function () {
                    if (1 & t[0]) throw t[1];
                    return t[1];
                },
                trys: [],
                ops: [],
            },
            f,
            y,
            t,
            g;
        return (
            (g = {
                next: verb(0),
                throw: verb(1),
                return: verb(2),
            }),
            'function' === typeof Symbol &&
                (g[Symbol.iterator] = function () {
                    return this;
                }),
            g
        );
        function verb(n) {
            return function (v) {
                return step([n, v]);
            };
        }
        function step(op) {
            if (f) throw new TypeError('Generator is already executing.');
            while (_)
                try {
                    if (
                        ((f = 1),
                        y &&
                            (t =
                                2 & op[0]
                                    ? y['return']
                                    : op[0]
                                      ? y['throw'] || ((t = y['return']) && t.call(y), 0)
                                      : y.next) &&
                            !(t = t.call(y, op[1])).done)
                    )
                        return t;
                    ((y = 0), t) && (op = [2 & op[0], t.value]);
                    switch (op[0]) {
                        case 0:
                        case 1:
                            t = op;
                            break;
                        case 4:
                            _.label++;
                            return {
                                value: op[1],
                                done: false,
                            };
                        case 5:
                            _.label++;
                            y = op[1];
                            op = [0];
                            continue;
                        case 7:
                            op = _.ops.pop();
                            _.trys.pop();
                            continue;
                        default:
                            if (
                                !((t = _.trys), (t = t.length > 0 && t[t.length - 1])) &&
                                (6 === op[0] || 2 === op[0])
                            ) {
                                _ = 0;
                                continue;
                            }
                            if (3 === op[0] && (!t || (op[1] > t[0] && op[1] < t[3]))) {
                                _.label = op[1];
                                break;
                            }
                            if (6 === op[0] && _.label < t[1]) {
                                _.label = t[1];
                                t = op;
                                break;
                            }
                            if (t && _.label < t[2]) {
                                _.label = t[2];
                                _.ops.push(op);
                                break;
                            }
                            t[2] && _.ops.pop();
                            _.trys.pop();
                            continue;
                    }
                    op = body.call(thisArg, _);
                } catch (e) {
                    op = [6, e];
                    y = 0;
                } finally {
                    f = t = 0;
                }
            if (5 & op[0]) throw op[1];
            return {
                value: op[0] ? op[1] : void 0,
                done: true,
            };
        }
    };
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
async function playAtkAnime(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    const unit = data.unit;
    const target = data.target;
    const flag = data.flag;
    const isCri = 0 != (1 & flag);
    const isDef = 0 != (2 & flag);
    const isBack = 0 != (4 & flag);
    delegate.centerUnit(unit);
    let actionIdx;
    do {
        if (isCri) {
            actionIdx = BattleConfg.BATTLE_ACTION.HIT_ATTACK;
            break;
        }
        const atkDelay = Model.instance().armData(unit.unit().arm(), Config.ARM_ATTR_NAME.ATK_DELAY);
        if (atkDelay) {
            actionIdx = BattleConfg.BATTLE_ACTION.GONG_JI_DELAY;
            break;
        }
        actionIdx = BattleConfg.BATTLE_ACTION.GONG_JI2;
    } while (false);
    const dir = unit.countDir(target);
    unit.setAction2(actionIdx, {
        dir: dir,
        hit: function () {
            helper.next();
        },
    });
    await helper.wait();
    if (isDef) {
        delegate.playSoundEffect(1 & flag ? Config.SOUND_INDEX.BLOCK_ZHONG : Config.SOUND_INDEX.BLOCK_QING);
        const srcDir = target.dir();
        let dir_1 = -1;
        unit && (dir_1 = target.countDir(unit));
        isBack && target.canBack(unit.pos()) && target.backMove(unit.pos());
        target.setAction2(BattleConfg.BATTLE_ACTION.FANG_YU, {
            dir: dir_1,
            func: function () {
                helper.next();
            },
        });
        await helper.wait();
        target.defaultAction(srcDir);
    } else {
        delegate.playSoundEffect(isCri ? Config.SOUND_INDEX.HARM_ZHONG : Config.SOUND_INDEX.HARM_QING);
        target.setAction2(BattleConfg.BATTLE_ACTION.SHOU_GONG_JI3, {
            dir: target.countDir(unit),
            func: function () {
                helper.next();
            },
        });
        await helper.wait();
    }
    unit.defaultAction();
    data.func();
}
export { playAtkAnime };
function testUnitMagic(delegate, unit, target, magic_idx) {
    var ret = 0;
    do {
        if (!unit.isExist() || unit.isHunLuan()) {
            ret = 1;
            break;
        }
        if (!target.isExist()) {
            ret = 2;
            break;
        }
        var hitarea = Model.instance().magicData(magic_idx, Config.MAGIC_ATTR_NAME.HITAREA);
        var units = delegate.filterHitAreaUnit(unit, hitarea, 10);
        if (-1 == units.indexOf(target)) {
            ret = 1;
            break;
        }
    } while (false);
    return ret;
}
async function _attack_2(delegate, helper, unit2, target) {
    delegate.enableNotify = true;
    delegate.playSoundEffect(Config.SOUND_INDEX.FIGHT);
    delegate.info2('围攻', function () {
        helper.next();
    });
    await helper.wait();
    delegate.unit_attack = unit2;
    const units2 = delegate.filterHitAreaUnit(
        target,
        unit2.control() ? Config.ATTACK_RANGE.ALL_SCREEN : target.hitareaIdx(),
        122,
    );
    const units = [];
    for (const unit2_1 of units2) {
        if (!unit2_1.isInAttackRange(target)) continue;
        units.push(unit2_1);
    }
    const idx = units.indexOf(unit2);
    units.splice(idx, 1);
    units.unshift(unit2);
    const atks = [];
    const xianfa = target.unit().skill(Config.SKILL_TYPE.XIANFA);
    let first = true;
    for (const unit of units) {
        if (xianfa) {
            const ret_1 = delegate.testUnit(target, unit);
            if (0 == ret_1) {
                await _attack2(delegate, helper, target, unit, BattleConfg.ATTACK_FLAG.ZHUDONG);
            }
        }
        const ret = delegate.testUnit(unit, target);
        if (1 == ret) continue;
        if (2 == ret) break;
        if (first) first = false;
        else {
            delegate.notify(
                3,
                unit.unit().name() + ' 响应了' + unit2.unit().name() + '的围攻',
                false,
            );
            setCharInfoBykey(delegate.g_charinfo, unit, 'state', {
                state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
            });
        }
        await _attack2(delegate, helper, unit, target, BattleConfg.ATTACK_FLAG.ZHUDONG | BattleConfg.ATTACK_FLAG.WEIGONG);
        atks.push(unit);
        await _attack5(delegate, helper, unit, target);
    }
    if (!xianfa) {
        const zonghu = target.unit().skill(Config.SKILL_TYPE.ZONGHU);
        for (const unit of atks) {
            let ret;
            if (zonghu) ret = testUnitMagic(delegate, target, unit, zonghu.magic);
            else {
                if (unit.unit().skill(Config.SKILL_TYPE.WEISHE)) continue;
                ret = delegate.testUnit(target, unit);
            }
            if (1 == ret) break;
            if (2 == ret) continue;
            zonghu &&
                delegate.notify(
                    3,
                    target.unit().name() +
                        ' 发动【' +
                        zonghu.name +
                        '】，用' +
                        Model.instance().magicData(zonghu.magic, Config.MAGIC_ATTR_NAME.NAME) +
                        '进行反击',
                    false,
                );
            await _attack6(delegate, helper, target, unit);
            break;
        }
    }
    delegate.enableNotify = false;
}
async function _attack_3(delegate, helper, unit, target, ex_data) {
    delegate.enableNotify = true;
    const fzgj = unit.unit().skill(Config.SKILL_TYPE.FZGJ);
    if (fzgj) {
        const targets = delegate.filterHitAreaUnit(unit, unit.hitareaIdx(), 10);
        targets.sort(function (a, b) {
            return a.hp_cur() - b.hp_cur();
        });
        targets.splice(targets.indexOf(target), 1);
        targets.unshift(target);
        const n = 1 + fzgj.v;
        const ids = new Set();
        for (let i = 0; i < n; i++) {
            let new_target;
            for (const target2 of targets) {
                if (!target2.isExist()) continue;
                if (ids.has(target2.unit().id())) continue;
                new_target = target2;
                break;
            }
            if (!new_target) break;
            i > 0 &&
                delegate.notify(
                    3,
                    unit.unit().name() +
                        ' 发动【' +
                        fzgj.name +
                        '】，继续攻击范围内的' +
                        new_target.unit().name(),
                );
            ids.add(new_target.unit().id());
            let flag = 0;
            i > 0 && (flag = BattleConfg.ATTACK_FLAG.FZGJ);
            await _attack_1(delegate, helper, unit, new_target, flag);
        }
    } else {
        await _attack_1(delegate, helper, unit, target, 0);
    }
    await _attack5(delegate, helper, unit, target);
    delegate.enableNotify = false;
}
async function _attack_1(delegate, helper, unit, target, flag) {
    const ydgj = unit.unit().skill(Config.SKILL_TYPE.YDGJ);
    if (!ydgj) {
        await _attack1(delegate, helper, unit, target, flag);
        return;
    }
    const targets = delegate.filterHitAreaUnit(unit, unit.hitareaIdx(), 2);
    targets.sort(function (a, b) {
        return a.hp_cur() - b.hp_cur();
    });
    targets.splice(targets.indexOf(target), 1);
    targets.unshift(target);
    const n = 1 + ydgj.v;
    for (let i = 0; i < n; ) {
        let new_target;
        for (const target2 of targets) {
            if (!target2.isExist()) continue;
            new_target = target2;
            break;
        }
        if (!new_target) break;
        i > 0 &&
            delegate.notify(
                3,
                unit.unit().name() +
                    ' 发动【' +
                    ydgj.name +
                    '】，继续攻击范围内的' +
                    new_target.unit().name(),
            );
        let flag2 = flag;
        i > 0 && (flag2 |= BattleConfg.ATTACK_FLAG.YDGJ);
        await _attack1(delegate, helper, unit, new_target, flag2);
        if (!new_target.isDeath()) break;
        i++;
    }
}
async function _attack1(delegate, helper, unit, target, flag) {
    if (
        target.unit().skill(Config.SKILL_TYPE.XIANFA) &&
        0 == delegate.testUnit(target, unit) &&
        target.isInAttackRange(unit)
    ) {
        const temp = unit;
        unit = target;
        target = temp;
    }
    if (0 == delegate.testUnit(unit, target)) {
        await _attack2(delegate, helper, unit, target, BattleConfg.ATTACK_FLAG.ZHUDONG | flag);
        await _attack6(delegate, helper, target, unit);
    }
}
async function _attack6(delegate, helper, target, unit) {
    const zonghu = target.unit().skill(Config.SKILL_TYPE.ZONGHU);
    if (zonghu) {
        const magic = zonghu.magic;
        if (0 == testUnitMagic(delegate, target, unit, magic)) {
            delegate.notify(
                3,
                target.unit().name() +
                    ' 发动【' +
                    zonghu.name +
                    '】，用' +
                    Model.instance().magicData(zonghu.magic, Config.MAGIC_ATTR_NAME.NAME) +
                    '进行反击',
                false,
            );
            await _magic(delegate, helper, target, magic, unit);
        }
        return;
    }
    let weishe = unit.unit().skill(Config.SKILL_TYPE.WEISHE);
    if (weishe) {
        delegate.notify(
            3,
            unit.unit().name() +
                ' 发动【' +
                weishe.name +
                '】，封杀了敌人的反击',
        );
        return;
    }
    if (0 != delegate.testUnit(target, unit)) return;
    await _attack2(delegate, helper, target, unit, BattleConfg.ATTACK_FLAG.FAN_JI);
    if (!unit.unit().skill(Config.SKILL_TYPE.HUANJI)) return;
    weishe = target.unit().skill(Config.SKILL_TYPE.WEISHE);
    if (weishe) {
        delegate.notify(
            3,
            target.unit().name() +
                ' 发动【' +
                weishe.name +
                '】，封杀了敌人的反击',
        );
        return;
    }
    if (0 != delegate.testUnit(unit, target)) return;
    await _attack2(delegate, helper, unit, target, BattleConfg.ATTACK_FLAG.FAN_JI);
}
async function _attack2(delegate, helper, unit, target, flag) {
    let n = 1;
    do {
        if (flag & BattleConfg.ATTACK_FLAG.ZHUDONG) {
            if (!unit.count_sjl(target)) break;
            n = 2;
            delegate.notify(1, unit.unit().name() + ' 触发连击');
            break;
        }
        if (flag & BattleConfg.ATTACK_FLAG.FAN_JI) {
            const v = target.unit().skill(Config.SKILL_TYPE.SHUANGQIANG);
            if (v) {
                delegate.notify(
                    3,
                    unit.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，反击必定连击',
                );
                n = 2;
            }
        }
    } while (false);
    const status = unit.getAtkStatus();
    for (let i = 0; i < n; i++) {
        const ret = delegate.testUnit(unit, target, 1);
        if (1 == ret) break;
        let flag2 = flag;
        i > 0 && (flag2 |= BattleConfg.ATTACK_FLAG.LIANJI);
        const dir = unit.countDir(target);
        dir != unit.dir() && (flag2 |= BattleConfg.ATTACK_FLAG.CHANGE_DIR);
        const data = unit.countAtkHarm(target, flag2);
        const atkDelay = Model.instance().armData(unit.unit().arm(), Config.ARM_ATTR_NAME.ATK_DELAY);
        let actionIdx;
        if (data.flag & BattleConfg.ATTACK_FLAG.CRIT) {
            actionIdx = atkDelay
                ? BattleConfg.BATTLE_ACTION.HIT_ATTACK_DELAY
                : BattleConfg.BATTLE_ACTION.HIT_ATTACK;
            if (unit.checkCrit()) {
                delegate.say4(unit.unit().getCritTxt(), function () {
                    helper.next();
                });
                await helper.wait();
            }
        } else {
            actionIdx = atkDelay ? BattleConfg.BATTLE_ACTION.GONG_JI_DELAY : BattleConfg.BATTLE_ACTION.GONG_JI2;
        }
        if (data.targets.length < 1) {
            await _attack4(delegate, helper, unit, target, 0);
        } else {
            unit.setAction2(actionIdx, {
                dir: dir,
                hit: function () {
                    helper.next();
                },
            });
            await helper.wait();
            const zhengdang = unit.unit().skill(Config.SKILL_TYPE.ZHENGDANG);
            zhengdang && delete zhengdang.temp;
            for (const d of data.targets) {
                if (zhengdang && d.harm > 0) {
                    zhengdang.hasOwnProperty('temp') || (zhengdang.temp = 0);
                    zhengdang.temp++;
                }
                await _attack3(delegate, helper, unit, d.target, d.harm, status, data.flag);
            }
        }
        const v = unit.unit().skill(Config.SKILL_TYPE.XUSHI);
        if (v && v.hasOwnProperty('temp')) {
            delete v.temp;
            delegate.notify(3, unit.unit().name() + '【' + v.name + '】特技被重置');
        }
    }
    unit.defaultAction();
}
async function _attack3(delegate, helper, unit, target, harm, status, flag7) {
    var target_charinfo, fanshi, dir, srcDir, info, v_1, mp, curMoney, money, v_2, c, v1, isMine, v_3, value, v_4, harm2, key, info, states, state, i, v2, v2, v_5, item_1, v, item;

    const __cor_gen = __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                target_charinfo = {};
                _a.label = 1;
            case 1:
                fanshi = target.unit().skill(Config.SKILL_TYPE.FANSHI);
                fanshi && fanshi.hasOwnProperty('temp') && delete fanshi.temp;
                delegate.centerUnit(target);
                if (!(0 == harm)) return [3, 3];
                delegate.playSoundEffect(
                    flag7 & BattleConfg.ATTACK_FLAG.CRIT
                        ? Config.SOUND_INDEX.BLOCK_ZHONG
                        : Config.SOUND_INDEX.BLOCK_QING,
                );
                delegate.notify(
                    1,
                    target.unit().name() + ' 格挡了' + unit.unit().name() + '的攻击',
                );
                fanshi && (fanshi.temp = 1);
                dir = -1;
                unit && (dir = target.countDir(unit));
                target.setAction2(BattleConfg.BATTLE_ACTION.FANG_YU, {
                    dir: dir,
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 2:
                _a.sent();
                target.defaultAction(-1);
                return [3, 7];
            case 3:
                status.length > 0 && setCharInfoBykey(target_charinfo, target, 'states', status);
                srcDir = target.dir();
                info = {};
                do {
                    v_1 = void 0;
                    if (flag7 & BattleConfg.ATTACK_FLAG.ZHUDONG) {
                        v_1 = unit.unit().skill(Config.SKILL_TYPE.XIXING);
                        if (v_1 && target.mp_cur() > 0) {
                            mp = Math.min(target.mp_cur(), v_1.v);
                            setCharInfoBykey(delegate.g_charinfo, unit, 'mp', unit.mp_cur());
                            unit.addMpCur(mp);
                            setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                            target.addMpCur(-mp);
                            delegate.notify(
                                3,
                                unit.unit().name() +
                                    ' 发动【' +
                                    v_1.name +
                                    '】，吸收了' +
                                    target.unit().name() +
                                    'MP(' +
                                    mp +
                                    ')',
                            );
                        }
                    }
                    v_1 = target.unit().skill(Config.SKILL_TYPE.HUNYOU);
                    if (v_1 && target.mp_cur() > 0) {
                        setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                        harm = Instance.range(harm, 0, target.mp_cur());
                        info.mp_add = harm;
                        target.addMpCur(-harm);
                        delegate.notify(
                            3,
                            target.unit().name() +
                                ' 发动【' +
                                v_1.name +
                                '】，减少' +
                                harm +
                                'MP',
                        );
                        break;
                    }
                    v_1 = unit.unit().skill(Config.SKILL_TYPE.JQFY);
                    if (v_1) {
                        v_1.temp += harm;
                        delegate.notify(
                            3,
                            unit.unit().name() +
                                ' 发动【' +
                                v_1.name +
                                '】，金钱增加' +
                                harm +
                                '(' +
                                v_1.temp +
                                ')',
                        );
                    }
                    v_1 = target.unit().skill(Config.SKILL_TYPE.JQFY);
                    if (v_1)
                        do {
                            if (target.hp_cur() < v_1.v) break;
                            curMoney = v_1.temp;
                            money = 4 * Math.abs(harm);
                            if (money > curMoney) break;
                            v_1.temp -= money;
                            delegate.notify(
                                3,
                                target.unit().name() +
                                    ' 发动【' +
                                    v_1.name +
                                    '】，抵消' +
                                    (harm - 1) +
                                    '伤害，消耗金钱' +
                                    money +
                                    '，受到伤害为1，剩余金钱为:' +
                                    v_1.temp,
                            );
                            harm = 1;
                        } while (false);
                    harm = Instance.range(harm, 0, target.hp_cur());
                    info.hp_add = harm;
                    do {
                        v_2 = delegate.testGuangHuan(target, Config.SKILL_TYPE.HUZHU, 5);
                        if (v_2) {
                            c = v_2.c;
                            v_2 = v_2.v;
                            if (target.unit().id() == v_2.unit) {
                                delegate.notify(
                                    3,
                                    c.unit().name() +
                                        ' 发动【' +
                                        v_2.name +
                                        '】，代替' +
                                        target.unit().name() +
                                        '损失HP ' +
                                        harm,
                                );
                                setCharInfoBykey(delegate.g_charinfo, c, 'hp', c.hp_cur());
                                c.addHpCur(-harm);
                                break;
                            }
                        }
                        setCharInfoBykey(delegate.g_charinfo, target, 'hp', target.hp_cur());
                        target.addHpCur(-harm);
                    } while (false);
                    delegate.notify(
                        1,
                        target.unit().name() +
                            ' 被' +
                            unit.unit().name() +
                            '攻击，受到' +
                            Math.abs(harm) +
                            '伤害',
                    );
                    do {
                        v1 = unit.unit().skill(Config.SKILL_TYPE.SHIXUE);
                        if (!v1) break;
                        if (unit.hp_cur() >= unit.hp()) break;
                        isMine = delegate.curCamp() < Config.UNIT_TYPE.ENEMY;
                        v_3 = v1.v;
                        unit.isInAttackRange2(target, v1.hitarea) || (v_3 = Math.floor(v_3 / 2));
                        value = Math.floor((v_3 * harm) / 100);
                        if (unit.isMine() != isMine) {
                            value = Math.min(v1.v, value);
                            delegate.notify(
                                3,
                                unit.unit().name() +
                                    ' 发动【' +
                                    v1.name +
                                    '】，吸取伤害' +
                                    v_3 +
                                    '%的HP，敌方回合每次吸血上限为' +
                                    v1.v +
                                    '点(' +
                                    value +
                                    ')',
                            );
                        } else
                            delegate.notify(
                                3,
                                unit.unit().name() +
                                    ' 发动【' +
                                    v1.name +
                                    '】，吸取伤害' +
                                    v_3 +
                                    '%的HP(' +
                                    value +
                                    ')',
                            );
                        setCharInfoBykey(delegate.g_charinfo, unit, 'hp', unit.hp_cur());
                        unit.addHpCur(value);
                    } while (false);
                } while (false);
                unit
                    ? target.setAction2(BattleConfg.BATTLE_ACTION.SHOU_GONG_JI3, {
                          dir: target.countDir(unit),
                          func: function () {
                              helper.next();
                          },
                      })
                    : target.setAction2(BattleConfg.BATTLE_ACTION.SHOU_GONG_JI, {
                          func: function () {
                              helper.next();
                          },
                      });
                delegate.playSoundEffect(
                    flag7 & BattleConfg.ATTACK_FLAG.CRIT ? Config.SOUND_INDEX.HARM_ZHONG : Config.SOUND_INDEX.HARM_QING,
                );
                target.showHarmNum(info);
                (target.unit().skill(Config.SKILL_TYPE.LBWB) || unit.unit().skill(Config.SKILL_TYPE.TPGJ)) &&
                    target.canBack(unit.pos()) &&
                    target.backMove(unit.pos());
                return [4];
            case 4:
                _a.sent();
                target.clsHarmNum();
                target.defaultAction(srcDir);
                v_4 = void 0;
                if (harm > 0) {
                    v_4 = unit.unit().skill(Config.SKILL_TYPE.HWYX);
                    if (v_4 && !v_4.hasOwnProperty('temp')) {
                        v_4.temp = 1;
                        delegate.notify(
                            2,
                            unit.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，攻击命中后，切换为加强防御状态',
                        );
                    }
                    v_4 = target.unit().skill(Config.SKILL_TYPE.HWYX);
                    if (v_4 && v_4.hasOwnProperty('temp')) {
                        delete v_4.temp;
                        delegate.notify(
                            2,
                            target.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，被攻击命中后，切换为加强攻击状态',
                        );
                    }
                }
                if (target.mp_cur() > 0) {
                    v_4 = target.unit().skill(Config.SKILL_TYPE.WUMOU);
                    if (v_4) {
                        delegate.notify(
                            3,
                            target.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，受伤后，减少' +
                                v_4.v +
                                'MP',
                        );
                        setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                        target.addMpCur(-v_4.v);
                    }
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.HUWEI);
                if (v_4) {
                    delegate.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v_4.name +
                            '】，使得攻击自己的' +
                            unit.unit().name() +
                            '混乱',
                    );
                    setCharInfoBykey(target_charinfo, unit, 'state', {
                        state: BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS,
                    });
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.GANGLIE);
                if (v_4) {
                    harm2 = Math.floor((harm * v_4.v) / 100);
                    if (harm2 > 0) {
                        delegate.notify(
                            3,
                            target.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，反弹' +
                                v_4.v +
                                '%伤害(' +
                                harm2 +
                                ')给' +
                                unit.unit().name(),
                        );
                        setCharInfoBykey(delegate.g_charinfo, unit, 'hp', unit.hp_cur());
                        unit.addHpCur(-harm2);
                    }
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.DUSHI);
                if (v_4) {
                    setCharInfoBykey(delegate.g_charinfo, unit, 'state', {
                        state: BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                    });
                    delegate.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v_4.name +
                            "】，使攻击自己的'" +
                            unit.unit().name() +
                            "'中毒",
                    );
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.YINGREN);
                if (v_4) {
                    setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                    setCharInfoBykey(delegate.g_charinfo, target, 'mp_add', v_4.v);
                    target.addMpCur(v_4.v);
                    delegate.notify(
                        3,
                        target.unit().name() +
                            ' 发动【' +
                            v_4.name +
                            '】，受攻击后MP +' +
                            v_4.v,
                    );
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.SHIPO);
                if (v_4) {
                    key = String(target.unit().id());
                    if (target_charinfo.hasOwnProperty(key)) {
                        info = target_charinfo[key];
                        states = [];
                        if (info.hasOwnProperty('state')) {
                            state = info.state;
                            for (
                                i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                                i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                                i++
                            )
                                if (state.hasOwnProperty(key)) {
                                    states.push({
                                        state: key,
                                    });
                                    delete state[key];
                                }
                            if (states.length > 0) {
                                setCharInfoBykey(target_charinfo, unit, 'states', states);
                                delegate.notify(
                                    3,
                                    target.unit().name() +
                                        ' 发动【' +
                                        v_4.name +
                                        '】，将异常反弹给' +
                                        unit.unit().name(),
                                );
                            }
                        }
                    }
                }
                v_4 = unit.unit().skill(Config.SKILL_TYPE.WJFY);
                if (v_4) {
                    target.addDef(-v_4.v);
                    delegate.notify(
                        3,
                        unit.unit().name() +
                            ' 发动【' +
                            v_4.name +
                            '】，降低' +
                            target.unit().name() +
                            '的防御力' +
                            v_4.v +
                            '点',
                    );
                }
                v_4 = unit.unit().skill(Config.SKILL_TYPE.XIAOFA);
                if (v_4) {
                    v2 = Math.floor((target.mp_cur() * v_4.v) / 100);
                    if (v2 > 0) {
                        setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                        target.addMpCur(-v2);
                        delegate.notify(
                            3,
                            unit.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，降低' +
                                target.unit().name() +
                                '当前MP的' +
                                v_4.v +
                                '%(' +
                                v2 +
                                ')',
                        );
                    }
                }
                v_4 = target.unit().skill(Config.SKILL_TYPE.HHGJ);
                if (v_4)
                    do {
                        if (v_4.hasOwnProperty('temp')) {
                            if (v_4.temp >= v_4.v2) break;
                        } else v_4.temp = 0;
                        v_4.temp++;
                        delegate.notify(
                            3,
                            target.unit().name() +
                                ' 发动【' +
                                v_4.name +
                                '】，已增加' +
                                v_4.temp +
                                '/' +
                                v_4.v2 +
                                '次',
                        );
                    } while (false);
                v_4 = unit.unit().skill(Config.SKILL_TYPE.BIYUE);
                if (v_4) {
                    v2 = 2 * target.unit().lv();
                    target.addHp(-v2);
                    delegate.notify(
                        2,
                        unit.unit().name() +
                            ' 发动【' +
                            v_4.name +
                            '】，' +
                            target.unit().name() +
                            '减少 ' +
                            v2 +
                            ' HP上限',
                    );
                }
                return [4, _ji_jiu(delegate, helper, [target, unit])];
            case 5:
                _a.sent();
                if (!target.isExist()) return [3, 9];
                if (target.hp_lose() < 1) return [3, 9];
                v_5 = target.unit().skill(Config.SKILL_TYPE.BUJI);
                if (!v_5) return [3, 9];
                item_1 = new Item(v_5.item, 1);
                return [4, _usePro(delegate, helper, target, target, item_1, null)];
            case 6:
                _a.sent();
                _a.label = 7;
            case 7:
                v = target.unit().skill(Config.SKILL_TYPE.XUSHI);
                if (v) {
                    v.hasOwnProperty('temp') || (v.temp = 0);
                    v.temp++;
                    delegate.notify(
                        2,
                        target.unit().name() +
                            ' 发动【' +
                            v.name +
                            '】，已叠加' +
                            v.temp +
                            '次',
                    );
                }
                _a.label = 8;
            case 8:
                false;
                _a.label = 9;
            case 9:
                return [4, _jiesuan(delegate, helper, target_charinfo)];
            case 10:
                _a.sent();
                setCharInfoBykey(delegate.g_charinfo, target, 'hj_exp_add', delegate.count_hjExp(target, unit, harm));
                setCharInfoBykey(delegate.g_charinfo, unit, 'exp_add', delegate.count_exp(unit, target));
                item = unit.unit().equip(Config.ITEM_CATEGORY.WEAPONS);
                item &&
                    Model.instance().itemData(item.id(), Config.ITEM_ATTR_NAME.ATK_ADD_EXP) &&
                    setCharInfoBykey(delegate.g_charinfo, unit, 'wq_exp_add', delegate.count_wqExp(unit, target, harm));
                target.isDeath() &&
                    setCharInfoBykey(delegate.g_charinfo, unit, 'fz_exp_add', delegate.count_skill(unit, target));
                return [2];
        }
    });

    let __cor_res = __cor_gen.next();

    while (!__cor_res.done) {
        const __cor_val = __cor_res.value;

        if (__cor_val && typeof __cor_val.then === 'function') {
            try {
                __cor_res = __cor_gen.next(await __cor_val);
            } catch (__cor_err) {
                __cor_res = __cor_gen.throw(__cor_err);
            }
        } else {
            __cor_res = __cor_gen.next(await helper.wait());
        }
    }

    return __cor_res.value;
}
async function _playAnime_and_say(delegate, helper, src, action, target, name, txt) {
    delegate.centerUnit(src, 1);
    const data: any = {
        func: function () {
            helper.next();
        },
    };
    target && (data.dir = src.countDir(target));
    src.setAction2(action, data);
    await helper.wait();
    delegate.playSoundEffect(Config.SOUND_INDEX.HUIFU);
    if (name) {
        delegate.info2(name, function () {
            helper.next();
        });
        await helper.wait();
    }
    if (txt) {
        delegate.say4('&' + src.unit().id() + '\n' + txt, function () {
            helper.next();
        });
        await helper.wait();
    }
    src.defaultAction();
}
async function _ji_jiu(delegate, helper, units) {
    for (const target of units) {
        if (target.hp_cur() > 0 || target.hp() < 1) continue;
        let succ = 0;
        const data = delegate.testGuangHuan(target, Config.SKILL_TYPE.JIJIU, 5);
        if (data) {
            const ji_jiu = data.v;
            if (1 != ji_jiu.temp) {
                ji_jiu.temp = 1;
                const src = data.c;
                await _playAnime_and_say(
                    delegate,
                    helper,
                    src,
                    BattleConfg.BATTLE_ACTION.GONG_JI_YU_BEI,
                    target,
                    ji_jiu.name,
                    ji_jiu.txt,
                );
                const dscInfo = {};
                setCharInfoBykey(dscInfo, target, 'meff', Model.instance().meff('resume_hp'));
                setCharInfoBykey(dscInfo, target, 'hp_add', Math.floor((target.hp() * ji_jiu.v) / 100));
                setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                await playMeff(delegate, helper, dscInfo, function (info) {
                    const add_hp = info.hp_add;
                    target.addHpCur(add_hp);
                    delegate.notify(
                        3,
                        target.unit().name() +
                            '处于濒死状态，' +
                            src.unit().name() +
                            '发动【' +
                            ji_jiu.name +
                            '】使其恢复HP:' +
                            add_hp,
                    );
                });
                succ = 1;
            }
        }
        if (succ) continue;
        const jiu_yuan = target.unit().skill(Config.SKILL_TYPE.JIUYUAN);
        if (jiu_yuan && !jiu_yuan.hasOwnProperty('temp')) {
            const units_3 = delegate.filterHitAreaUnit(target, jiu_yuan.hitarea, 13);
            if (units_3.length >= 1) {
                jiu_yuan.temp = 1;
                await _playAnime_and_say(
                    delegate,
                    helper,
                    target,
                    BattleConfg.BATTLE_ACTION.GONG_JI_YU_BEI,
                    void 0,
                    jiu_yuan.name,
                    jiu_yuan.txt,
                );
                const dscInfo = {};
                setCharInfoBykey(dscInfo, target, 'meff', Model.instance().meff('resume_hp'));
                setCharInfoBykey(dscInfo, target, 'hp_add', target.hp());
                setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                await playMeff(delegate, helper, dscInfo, function (info) {
                    const add_hp = info.hp_add;
                    target.addHpCur(add_hp);
                    delegate.notify(
                        3,
                        target.unit().name() +
                            '处于濒死状态，身边存在友军，满血复活',
                    );
                });
            }
        }
    }
}
async function _attack4(delegate, helper, unit, target, flag) {
    const dir = unit.countDir(target);
    let actionIdx;
    do {
        if (1 & flag) {
            actionIdx = BattleConfg.BATTLE_ACTION.HIT_ATTACK;
            break;
        }
        const atkDelay = Model.instance().armData(unit.unit().arm(), Config.ARM_ATTR_NAME.ATK_DELAY);
        if (atkDelay) {
            actionIdx = BattleConfg.BATTLE_ACTION.GONG_JI_DELAY;
            break;
        }
        actionIdx = BattleConfg.BATTLE_ACTION.GONG_JI2;
    } while (false);
    delegate.centerUnit(unit);
    unit.setAction2(actionIdx, {
        dir: dir,
        func: function () {
            helper.next();
        },
        hit: function () {
            delegate.playSoundEffect(Config.SOUND_INDEX.HUI_KONG);
        },
    });
    await helper.wait();
}
async function _attack5(delegate, helper, unit, target) {
    const units = delegate.getTCDKUnits(unit, target);
    if (units.length < 1) return;
    for (const unit_1 of units) {
        if (!target.isExist()) break;
        const tcdk = unit_1.unit().skill(Config.SKILL_TYPE.TCDK);
        tcdk.hasOwnProperty('temp') || (tcdk.temp = 0);
        if (tcdk.temp >= tcdk.v) break;
        tcdk.temp++;
        delegate.notify(
            3,
            unit_1.unit().name() +
                ' 发动【' +
                tcdk.name +
                '】，攻击' +
                target.unit().name() +
                '，已发动(' +
                tcdk.temp +
                '/' +
                tcdk.v +
                ')',
        );
        await _attack1(delegate, helper, unit_1, target, 0);
    }
}
function setCharInfoBykey(charinfo2, char, key, value) {
    var e_9, _a;
    var key1 = String(char.unit().id());
    var charinfo1;
    if (charinfo2.hasOwnProperty(key1)) charinfo1 = charinfo2[key1];
    else {
        charinfo1 = {
            c: char,
        };
        var index = void 0;
        if (charinfo2.hasOwnProperty('index')) index = charinfo2.index;
        else {
            index = [];
            charinfo2.index = index;
        }
        index.push(char.unit().id());
        charinfo2[key1] = charinfo1;
    }
    switch (key) {
        case 'exp_add':
        case 'wq_exp_add':
        case 'hj_exp_add':
        case 'fz_exp_add':
            if (!charinfo1.hasOwnProperty(key)) {
                charinfo1[key] = value;
                break;
            }
            charinfo1[key] = Math.max(charinfo1[key], value);
            break;
        case 'hp':
        case 'mp':
            if (charinfo1.hasOwnProperty(key)) break;
            charinfo1[key] = value;
            break;
        case 'hp_add':
        case 'mp_add':
            if (!charinfo1.hasOwnProperty(key)) {
                charinfo1[key] = value;
                break;
            }
            charinfo1[key] += value;
            break;
        case 'state':
            var vals = void 0;
            if (charinfo1.hasOwnProperty('states')) vals = charinfo1.states;
            else {
                vals = {};
                charinfo1.states = vals;
            }
            var state = value.state;
            vals[String(state)] = value;
            break;
        case 'states':
            var vals = void 0;
            if (charinfo1.hasOwnProperty(key)) vals = charinfo1[key];
            else {
                vals = {};
                charinfo1[key] = vals;
            }
            try {
                for (
                    var value_1 = __values(value), value_1_1 = value_1.next();
                    !value_1_1.done;
                    value_1_1 = value_1.next()
                ) {
                    var data = value_1_1.value;
                    var state = data.state;
                    vals[String(state)] = data;
                }
            } catch (e_9_1) {
                e_9 = {
                    error: e_9_1,
                };
            } finally {
                try {
                    value_1_1 && !value_1_1.done && (_a = value_1.return) && _a.call(value_1);
                } finally {
                    if (e_9) throw e_9.error;
                }
            }
            break;
        default:
            charinfo1[key] = value;
    }
}
export { setCharInfoBykey };
async function _jiesuan(delegate, helper, charinfo) {
    var lastMeffIdxs, order, index, stausChange, index_1, index_1_1, id, data, data7, target, jianti, states, tag, tip, key, data_1, meffIdx, remove, lift, state, data3, data_2, key_1, key_2, ary, c, isMine, levelup_info, learn_magics, unit, data_3, EXP_LIMIT, exp, exp_add, magics1, magics2, idxs, magics1_1, magics1_1_1, id_1, magics2_1, magics2_1_1, id_2, item, exp, vs1, exp9, vs2, item, exp, vv1, exp9, vv2, item, exp, vv1, exp9, vv2, n1, n2, learn_magics_1, learn_magics_1_1, idx, name, e_10_1, item, item, item, e_11_1, order_1, order_1_1, key, info, len, i, v, target, meffIdx, e_12_1, stausChange_1, stausChange_1_1, target;
    var e_11, _a, e_13, _b, e_14, _c, e_10, _d, e_12, _e, e_15, _f;

    const __cor_gen_1 = __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                if (!charinfo.hasOwnProperty('index')) return [3, 50];
                lastMeffIdxs = {};
                order = [];
                index = charinfo.index;
                stausChange = new Set();
                _g.label = 1;
            case 1:
                _g.trys.push([1, 35, 36, 37]);
                ((index_1 = ((e_11 = void 0), __values(index))), (index_1_1 = index_1.next()));
                _g.label = 2;
            case 2:
                if (!!index_1_1.done) return [3, 34];
                id = index_1_1.value;
                data = charinfo[String(id)];
                data7 = {};
                target = data.c;
                data.hasOwnProperty('exp_add') && data.exp_add > 0 && (data7.exp_add = data.exp_add);
                data.hasOwnProperty('wq_exp_add') && data.wq_exp_add > 0 && (data7.wq_exp_add = data.wq_exp_add);
                data.hasOwnProperty('hj_exp_add') && data.hj_exp_add > 0 && (data7.hj_exp_add = data.hj_exp_add);
                data.hasOwnProperty('fz_exp_add') && data.fz_exp_add > 0 && (data7.fz_exp_add = data.fz_exp_add);
                if (data.hasOwnProperty('hp') && data.hp != target.hp_cur()) {
                    data7.hp = data.hp;
                    data7.hp_add = target.hp_cur() - data.hp;
                }
                if (data.hasOwnProperty('mp') && data.mp != target.mp_cur()) {
                    data7.mp = data.mp;
                    data7.mp_add = target.mp_cur() - data.mp;
                }
                if (data.hasOwnProperty('states')) {
                    target.setStateAnimeVisible(false);
                    jianti = target.unit().skill(Config.SKILL_TYPE.JIANTI);
                    states = data.states;
                    tag = false;
                    tip = false;
                    for (key in states) {
                        data_1 = states[key];
                        meffIdx = void 0;
                        remove = false;
                        data_1.hasOwnProperty('remove') && (remove = data_1.remove);
                        lift = 0;
                        data_1.hasOwnProperty('lift') && (lift = data_1.lift);
                        state = data_1.state;
                        if (remove) {
                            if (target.status(state) != lift) continue;
                            do {
                                data3 = Model.instance().stateExInfoByIdx(state);
                                if (data3.hasOwnProperty('meff1')) {
                                    meffIdx = data3.meff1;
                                    break;
                                }
                                data_1.hasOwnProperty('meff1') &&
                                    data_1.meff1 &&
                                    (meffIdx = Model.instance().stateExInfoByIdx(
                                        BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                                    ).meff1);
                            } while (false);
                        } else {
                            if (
                                jianti &&
                                state >= BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS &&
                                state <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS
                            ) {
                                if (!tip) {
                                    tip = true;
                                    delegate.notify(
                                        3,
                                        target.unit().name() +
                                            ' 发动【' +
                                            jianti.name +
                                            '】，不受异常',
                                    );
                                }
                                continue;
                            }
                            data_2 = Model.instance().stateExInfoByIdx(state);
                            key_1 = 'meff' + lift;
                            data_2.hasOwnProperty(key_1) && (meffIdx = data_2[key_1]);
                        }
                        if (void 0 != meffIdx) {
                            key_2 = String(meffIdx);
                            ary = void 0;
                            if (lastMeffIdxs.hasOwnProperty(key_2)) ary = lastMeffIdxs[key_2];
                            else {
                                ary = [];
                                lastMeffIdxs[key_2] = ary;
                                order.push(key_2);
                            }
                            ary.push({
                                target: target,
                                meffIdx: meffIdx,
                            });
                        }
                        target.setStateRound(data_1);
                        tag ||
                            (state != BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS &&
                                state != BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS) ||
                            (tag = true);
                    }
                    stausChange.add(target);
                }
                if (Tool.len(data7) < 1) return [3, 33];
                data7.c = target;
                _g.label = 3;
            case 3:
                false;
                c = data7.c;
                isMine = !!delegate.isTrain() || c.type() == Config.UNIT_TYPE.MINE;
                levelup_info = {};
                learn_magics = new Set();
                unit = c.unit();
                data_3 = {};
                if (data7.hasOwnProperty('hp_add')) {
                    data_3.hp = data7.hp;
                    data_3.hp_add = data7.hp_add;
                    delete data7.hp_add;
                    delete data7.hp;
                }
                if (data7.hasOwnProperty('mp_add')) {
                    data_3.mp = data7.mp;
                    data_3.mp_add = data7.mp_add;
                    delete data7.mp_add;
                    delete data7.mp;
                }
                if (data7.hasOwnProperty('exp_add'))
                    do {
                        if (!c.canAddExp()) {
                            delete data7.exp_add;
                            break;
                        }
                        EXP_LIMIT = Model.EXP_LIMIT;
                        exp = unit.exp();
                        exp_add = Math.min(data7.exp_add, EXP_LIMIT - exp);
                        if (exp_add > 0) {
                            data_3.exp = exp;
                            data_3.exp_add = exp_add;
                            data7.exp_add -= exp_add;
                            data7.exp_add < 1 && delete data7.exp_add;
                        }
                        magics1 = Tool.clone(c.unit().magics());
                        if (unit.addExp(exp_add)) {
                            levelup_info.lv_up = true;
                            c.unit().modify(true);
                            magics2 = c.unit().magics();
                            if (magics2.length != magics1.length) {
                                idxs = new Set();
                                try {
                                    for (
                                        magics1_1 = ((e_13 = void 0), __values(magics1)),
                                            magics1_1_1 = magics1_1.next();
                                        !magics1_1_1.done;
                                        magics1_1_1 = magics1_1.next()
                                    ) {
                                        id_1 = magics1_1_1.value;
                                        idxs.add(id_1);
                                    }
                                } catch (e_13_1) {
                                    e_13 = {
                                        error: e_13_1,
                                    };
                                } finally {
                                    try {
                                        magics1_1_1 &&
                                            !magics1_1_1.done &&
                                            (_b = magics1_1.return) &&
                                            _b.call(magics1_1);
                                    } finally {
                                        if (e_13) throw e_13.error;
                                    }
                                }
                                try {
                                    for (
                                        magics2_1 = ((e_14 = void 0), __values(magics2)),
                                            magics2_1_1 = magics2_1.next();
                                        !magics2_1_1.done;
                                        magics2_1_1 = magics2_1.next()
                                    ) {
                                        id_2 = magics2_1_1.value;
                                        idxs.has(id_2) || learn_magics.add(id_2);
                                    }
                                } catch (e_14_1) {
                                    e_14 = {
                                        error: e_14_1,
                                    };
                                } finally {
                                    try {
                                        magics2_1_1 &&
                                            !magics2_1_1.done &&
                                            (_c = magics2_1.return) &&
                                            _c.call(magics2_1);
                                    } finally {
                                        if (e_14) throw e_14.error;
                                    }
                                }
                            }
                        }
                    } while (false);
                if (data7.hasOwnProperty('wq_exp_add'))
                    do {
                        item = unit.equip(Config.ITEM_CATEGORY.WEAPONS);
                        if (!item) {
                            delete data7.wq_exp_add;
                            break;
                        }
                        if (!item.canAddExp()) {
                            delete data7.wq_exp_add;
                            break;
                        }
                        exp = item.exp();
                        vs1 = item.attrs();
                        exp9 = unit.equipAddExp(Config.ITEM_CATEGORY.WEAPONS, data7.wq_exp_add);
                        if (-1 == exp9) {
                            vs2 = Tool.clone(item.attrs());
                            levelup_info.wq_v = [vs1, vs2];
                            data_3.wq_exp = exp;
                            data_3.wq_exp_add = 100 - exp;
                        } else if (0 == exp9) delete data7.wq_exp_add;
                        else {
                            data_3.wq_exp = exp;
                            data_3.wq_exp_add = exp9;
                            data7.wq_exp_add -= exp9;
                            data7.wq_exp_add < 1 && delete data7.wq_exp_add;
                        }
                    } while (false);
                if (data7.hasOwnProperty('hj_exp_add'))
                    do {
                        item = unit.equip(Config.ITEM_CATEGORY.ARMOR);
                        if (!item) {
                            delete data7.hj_exp_add;
                            break;
                        }
                        if (!item.canAddExp()) {
                            delete data7.hj_exp_add;
                            break;
                        }
                        exp = item.exp();
                        vv1 = item.attrs();
                        exp9 = unit.equipAddExp(Config.ITEM_CATEGORY.ARMOR, data7.hj_exp_add);
                        if (-1 == exp9) {
                            vv2 = Tool.clone(item.attrs());
                            levelup_info.hj_v = [vv1, vv2];
                            data_3.hj_exp = exp;
                            data_3.hj_exp_add = 100 - exp;
                        } else if (0 == exp9) delete data7.hj_exp_add;
                        else {
                            data_3.hj_exp = exp;
                            data_3.hj_exp_add = exp9;
                            data7.hj_exp_add -= exp9;
                            data7.hj_exp_add < 1 && delete data7.hj_exp_add;
                        }
                    } while (false);
                if (data7.hasOwnProperty('fz_exp_add'))
                    do {
                        item = unit.equip(Config.ITEM_CATEGORY.AUXILIARY);
                        if (!item) {
                            delete data7.fz_exp_add;
                            break;
                        }
                        if (!item.canAddExp()) {
                            delete data7.fz_exp_add;
                            break;
                        }
                        exp = item.exp();
                        vv1 = item.attrs();
                        exp9 = unit.equipAddExp(Config.ITEM_CATEGORY.AUXILIARY, data7.fz_exp_add);
                        if (-1 == exp9) {
                            vv2 = Tool.clone(item.attrs());
                            levelup_info.fz_v = [vv1, vv2];
                            data_3.fz_exp = exp;
                            data_3.fz_exp_add = 100 - exp;
                        } else if (0 == exp9) delete data7.fz_exp_add;
                        else {
                            data_3.fz_exp = exp;
                            data_3.fz_exp_add = exp9;
                            data7.fz_exp_add -= exp9;
                            data7.fz_exp_add < 1 && delete data7.fz_exp_add;
                        }
                    } while (false);
                n1 = Tool.len(data_3);
                n2 = Tool.len(levelup_info);
                if (n1 < 1 && n2 < 1) return [3, 33];
                if (!(n1 > 0)) return [3, 9];
                data_3.c = c;
                delegate.centerUnit(c);
                delegate.scheduleOnce(function () {
                    helper.next();
                }, 0.1);
                return [4];
            case 4:
                _g.sent();
                if (!isMine) return [3, 6];
                delegate.showMineunitInfo(data_3, function () {
                    helper.next();
                });
                return [4];
            case 5:
                _g.sent();
                return [3, 8];
            case 6:
                if (!(data_3.hasOwnProperty('hp') || data_3.hasOwnProperty('mp'))) return [3, 8];
                delegate.showOtherunitInfo(data_3, function () {
                    helper.next();
                });
                return [4];
            case 7:
                _g.sent();
                _g.label = 8;
            case 8:
                data_3.hasOwnProperty('hp') && c.defaultAction();
                _g.label = 9;
            case 9:
                if (!(isMine && n2 > 0)) return [3, 32];
                if (!levelup_info.hasOwnProperty('lv_up')) return [3, 20];
                c.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_QUAN_JU_DAO, {
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 10:
                _g.sent();
                delegate.info2(unit.name() + ' 升为' + unit.lv() + '级', function () {
                    helper.next();
                });
                return [4];
            case 11:
                _g.sent();
                _g.label = 12;
            case 12:
                _g.trys.push([12, 17, 18, 19]);
                ((learn_magics_1 = ((e_10 = void 0), __values(learn_magics))),
                    (learn_magics_1_1 = learn_magics_1.next()));
                _g.label = 13;
            case 13:
                if (!!learn_magics_1_1.done) return [3, 16];
                idx = learn_magics_1_1.value;
                name = Model.instance().magicData(idx, Config.MAGIC_ATTR_NAME.NAME);
                delegate.info2('学会了法术「' + name + '」！', function () {
                    helper.next();
                });
                return [4];
            case 14:
                _g.sent();
                _g.label = 15;
            case 15:
                learn_magics_1_1 = learn_magics_1.next();
                return [3, 13];
            case 16:
                return [3, 19];
            case 17:
                e_10_1 = _g.sent();
                e_10 = {
                    error: e_10_1,
                };
                return [3, 19];
            case 18:
                try {
                    learn_magics_1_1 &&
                        !learn_magics_1_1.done &&
                        (_d = learn_magics_1.return) &&
                        _d.call(learn_magics_1);
                } finally {
                    if (e_10) throw e_10.error;
                }
                return [7];
            case 19:
                c.defaultAction();
                _g.label = 20;
            case 20:
                if (!levelup_info.hasOwnProperty('wq_v')) return [3, 24];
                delegate.playWeaponLevelUpAnime(c, function () {
                    helper.next();
                });
                return [4];
            case 21:
                _g.sent();
                delegate.playSoundEffect(Config.SOUND_INDEX.ITEM_UPGRADE);
                delegate.info2('武器等级上升！', function () {
                    helper.next();
                });
                return [4];
            case 22:
                _g.sent();
                item = unit.equip(Config.ITEM_CATEGORY.WEAPONS);
                delegate.itemUpgradeInfo({
                    value: levelup_info.wq_v,
                    name: c.unit().name(),
                    item: item,
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 23:
                _g.sent();
                _g.label = 24;
            case 24:
                if (!levelup_info.hasOwnProperty('hj_v')) return [3, 28];
                delegate.playArmorLevelUpAnime(c, function () {
                    helper.next();
                });
                return [4];
            case 25:
                _g.sent();
                delegate.playSoundEffect(Config.SOUND_INDEX.ITEM_UPGRADE);
                delegate.info2('护具等级上升！', function () {
                    helper.next();
                });
                return [4];
            case 26:
                _g.sent();
                item = unit.equip(Config.ITEM_CATEGORY.ARMOR);
                delegate.itemUpgradeInfo({
                    value: levelup_info.hj_v,
                    name: c.unit().name(),
                    item: item,
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 27:
                _g.sent();
                _g.label = 28;
            case 28:
                if (!levelup_info.hasOwnProperty('fz_v')) return [3, 32];
                delegate.playArmorLevelUpAnime(c, function () {
                    helper.next();
                });
                return [4];
            case 29:
                _g.sent();
                delegate.playSoundEffect(Config.SOUND_INDEX.ITEM_UPGRADE);
                delegate.info2('辅助等级上升！', function () {
                    helper.next();
                });
                return [4];
            case 30:
                _g.sent();
                item = unit.equip(Config.ITEM_CATEGORY.AUXILIARY);
                delegate.itemUpgradeInfo({
                    value: levelup_info.fz_v,
                    name: c.unit().name(),
                    item: item,
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 31:
                _g.sent();
                _g.label = 32;
            case 32:
                return [3, 3];
            case 33:
                index_1_1 = index_1.next();
                return [3, 2];
            case 34:
                return [3, 37];
            case 35:
                e_11_1 = _g.sent();
                e_11 = {
                    error: e_11_1,
                };
                return [3, 37];
            case 36:
                try {
                    index_1_1 && !index_1_1.done && (_a = index_1.return) && _a.call(index_1);
                } finally {
                    if (e_11) throw e_11.error;
                }
                return [7];
            case 37:
                if (!(order.length > 0)) return [3, 48];
                _g.label = 38;
            case 38:
                _g.trys.push([38, 46, 47, 48]);
                ((order_1 = ((e_12 = void 0), __values(order))), (order_1_1 = order_1.next()));
                _g.label = 39;
            case 39:
                if (!!order_1_1.done) return [3, 45];
                key = order_1_1.value;
                info = lastMeffIdxs[key];
                len = info.length;
                i = 0;
                _g.label = 40;
            case 40:
                if (!(i < len)) return [3, 44];
                v = info[i];
                target = v.target;
                meffIdx = v.meffIdx;
                if (!(i == len - 1)) return [3, 42];
                delegate.meff(
                    target.node().position,
                    meffIdx,
                    function () {
                        helper.next();
                    },
                    null,
                );
                return [4];
            case 41:
                _g.sent();
                return [3, 43];
            case 42:
                delegate.meff(target.node().position, meffIdx, void 0, void 0);
                _g.label = 43;
            case 43:
                i++;
                return [3, 40];
            case 44:
                order_1_1 = order_1.next();
                return [3, 39];
            case 45:
                return [3, 48];
            case 46:
                e_12_1 = _g.sent();
                e_12 = {
                    error: e_12_1,
                };
                return [3, 48];
            case 47:
                try {
                    order_1_1 && !order_1_1.done && (_e = order_1.return) && _e.call(order_1);
                } finally {
                    if (e_12) throw e_12.error;
                }
                return [7];
            case 48:
                try {
                    for (
                        stausChange_1 = ((e_15 = void 0), __values(stausChange)),
                            stausChange_1_1 = stausChange_1.next();
                        !stausChange_1_1.done;
                        stausChange_1_1 = stausChange_1.next()
                    ) {
                        target = stausChange_1_1.value;
                        target.refStateAnime();
                        target.defaultAction();
                    }
                } catch (e_15_1) {
                    e_15 = {
                        error: e_15_1,
                    };
                } finally {
                    try {
                        stausChange_1_1 &&
                            !stausChange_1_1.done &&
                            (_f = stausChange_1.return) &&
                            _f.call(stausChange_1);
                    } finally {
                        if (e_15) throw e_15.error;
                    }
                }
                _g.label = 49;
            case 49:
                false;
                _g.label = 50;
            case 50:
                return [2];
        }
    });

    let __cor_res_1 = __cor_gen_1.next();

    while (!__cor_res_1.done) {
        const __cor_val_1 = __cor_res_1.value;

        if (__cor_val_1 && typeof __cor_val_1.then === 'function') {
            try {
                __cor_res_1 = __cor_gen_1.next(await __cor_val_1);
            } catch (__cor_err_1) {
                __cor_res_1 = __cor_gen_1.throw(__cor_err_1);
            }
        } else {
            __cor_res_1 = __cor_gen_1.next(await helper.wait());
        }
    }

    return __cor_res_1.value;
}
async function unitHide(delegate, helper, units, type) {
    const masterId = delegate.selfMasterId();
    for (const unit2 of units) {
        delegate.centerUnit(unit2);
        if (0 != type) {
            const msg = unit2.retireMessage();
            if (msg) {
                delegate.say4('&' + unit2.unit().id() + '\n' + msg, function () {
                    helper.next();
                });
                await helper.wait();
            }
        }
        type == BattleConfg.HIDE_TYPE.BAI_TUI &&
            unit2.unit().id() == masterId &&
            (type = BattleConfg.HIDE_TYPE.SI_WANG);
        type != BattleConfg.HIDE_TYPE.CHE_LI && unit2.setCurHp(0);
        unit2.setOhterNodeVisible(false);
        const actions = [
            BattleConfg.BATTLE_ACTION.CHETUI,
            BattleConfg.BATTLE_ACTION.RETREAT,
            BattleConfg.BATTLE_ACTION.DEATH,
        ];
        unit2.setAction2(actions[type], {
            func: function () {
                helper.next();
            },
        });
        await helper.wait();
        delegate.isTrain() || unit2.unit().incRetreat();
        unit2.setVisible(false);
    }
}
async function unitDeath(delegate, helper) {
    delegate.run_script(function () {
        helper.next();
    });
    await helper.wait();
    const death_targets = delegate.getDyingUnits();
    if (death_targets.length > 0) {
        await unitHide(delegate, helper, death_targets, BattleConfg.HIDE_TYPE.BAI_TUI);
    }
    delegate.run_script(function () {
        helper.next();
    });
    await helper.wait();
}
async function _magic(delegate, helper, src, magicIdx, dsc) {
    var magic_name, expend_mp, v, v2, n, fslj, i, data, Mcall, center, pos, flag, magicType, _a, weather, cw, ary, ary2, index_2, targets2, targets, targets2_1, targets2_1_1, t, targets_3, targets_3_1, target, idxs, v, states, idxs_1, idxs_1_1, idx, v, s3, targets, magic_idxs, p2, ps, i_1, ps_1, ps_1_1, p3, c, e_17_1, random_target, targets_5, i_2, newTargets, targets_4, targets_4_1, t, len, target, targets, all_screen, targets9, targets9_1, targets9_1_1, t, index;
    var e_18, _b, e_19, _c, e_20, _d, e_17, _e, e_21, _f, e_22, _g;
    void 0 === dsc && (dsc = void 0);

    const __cor_gen_2 = __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                delegate.enableNotify = true;
                magic_name = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.NAME);
                dsc &&
                    delegate.notify(
                        1,
                        src.unit().name() +
                            ' 对' +
                            dsc.unit().name() +
                            "释放法术'" +
                            magic_name +
                            "'",
                    );
                expend_mp = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EXPEND_MP);
                if (expend_mp > 0) {
                    v = src.unit().skill(Config.SKILL_TYPE.DUOMOU);
                    if (v) {
                        v2 = Math.floor((expend_mp * v.v) / 100);
                        expend_mp -= v2;
                        delegate.notify(
                            3,
                            src.unit().name() +
                                ' 发动【' +
                                v.name +
                                '】，节约' +
                                v.v +
                                '%MP(' +
                                v2 +
                                ')',
                        );
                    }
                    setCharInfoBykey(delegate.g_charinfo, src, 'mp', src.mp_cur());
                    src.addMpCur(-expend_mp);
                }
                delegate.unit_magic = src;
                n = 1;
                fslj = src.unit().skill(Config.SKILL_TYPE.FSLJ);
                if (fslj) {
                    n++;
                    delegate.notify(
                        3,
                        src.unit().name() +
                            ' 发动【' +
                            fslj.name +
                            '】，可多施展一次法术。',
                    );
                }
                i = 0;
                _h.label = 1;
            case 1:
                if (!(i < n)) return [3, 28];
                delegate.setCurUnit2(src);
                delegate.centerUnit(src, 1);
                data = {
                    func: function () {
                        helper.next();
                    },
                };
                dsc && (data.dir = src.countDir(dsc));
                src.setAction2(BattleConfg.BATTLE_ACTION.GONG_JI_YU_BEI, data);
                return [4];
            case 2:
                _h.sent();
                delegate.playSoundEffect(Config.SOUND_INDEX.HUIFU);
                delegate.info2(magic_name, function () {
                    helper.next();
                });
                return [4];
            case 3:
                _h.sent();
                src.defaultAction();
                Mcall = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.MCALL);
                if (!(void 0 != Mcall)) return [3, 5];
                dsc && delegate.centerUnit(dsc, 1);
                center = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.MCALL_CENTER);
                pos = void 0;
                pos = center || !dsc ? cc.v3(0, 0) : delegate.convertToWorldSpaceAR(dsc.node());
                delegate.MCall(Mcall, pos, function () {
                    helper.next();
                });
                return [4];
            case 4:
                _h.sent();
                _h.label = 5;
            case 5:
                flag = 0;
                i > 0 && (flag |= BattleConfg.ATTACK_FLAG.LIANJI);
                magicType = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TYPE);
                _a = magicType;
                switch (_a) {
                    case Config.MAGIC_TYPE.QIHOUBIANHUA:
                        return [3, 6];
                    case Config.MAGIC_TYPE.LIANJI:
                        return [3, 8];
                    case Config.MAGIC_TYPE.XUANWU:
                        return [3, 9];
                    case Config.MAGIC_TYPE.BAZHENTU:
                        return [3, 10];
                }
                return [3, 19];
            case 6:
                weather = -1;
                cw = delegate.weather();
                ary = [
                    Model.instance().magicConfig('qing'),
                    Model.instance().magicConfig('yin'),
                    Model.instance().magicConfig('yu'),
                    Model.instance().magicConfig('feng'),
                ];
                ary2 = [
                    BattleConfg.WEATHER.QING,
                    BattleConfg.WEATHER.YIN,
                    BattleConfg.WEATHER.HAO_YU,
                    BattleConfg.WEATHER.FENG,
                ];
                for (index_2 = 0; index_2 < ary.length; index_2++)
                    if (ary[index_2] == magicIdx) {
                        weather = ary2[index_2];
                        break;
                    }
                setCharInfoBykey(delegate.g_charinfo, src, 'exp_add', 3);
                if (-1 == weather || weather == cw) {
                    setCharInfoBykey(delegate.g_charinfo, src, 'miss', true);
                    setCharInfoBykey(delegate.g_charinfo, src, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                    return [3, 26];
                }
                delegate.switchWeather(weather, function () {
                    helper.next();
                });
                return [4];
            case 7:
                _h.sent();
                return [3, 26];
            case 8:
                return [3, 26];
            case 9:
                targets2 = delegate.units();
                targets = [];
                try {
                    for (
                        targets2_1 = ((e_18 = void 0), __values(targets2)), targets2_1_1 = targets2_1.next();
                        !targets2_1_1.done;
                        targets2_1_1 = targets2_1.next()
                    ) {
                        t = targets2_1_1.value;
                        if (!t.isExist()) continue;
                        targets.push(t);
                    }
                } catch (e_18_1) {
                    e_18 = {
                        error: e_18_1,
                    };
                } finally {
                    try {
                        targets2_1_1 && !targets2_1_1.done && (_b = targets2_1.return) && _b.call(targets2_1);
                    } finally {
                        if (e_18) throw e_18.error;
                    }
                }
                delegate.sortUnits(targets);
                try {
                    for (
                        targets_3 = ((e_19 = void 0), __values(targets)), targets_3_1 = targets_3.next();
                        !targets_3_1.done;
                        targets_3_1 = targets_3.next()
                    ) {
                        target = targets_3_1.value;
                        idxs = new Set();
                        while (true) {
                            v = Tool.random(0, 21);
                            if (idxs.has(v)) continue;
                            idxs.add(v);
                            if (idxs.size > 9) break;
                        }
                        states = [];
                        try {
                            for (
                                idxs_1 = ((e_20 = void 0), __values(idxs)), idxs_1_1 = idxs_1.next();
                                !idxs_1_1.done;
                                idxs_1_1 = idxs_1.next()
                            ) {
                                idx = idxs_1_1.value;
                                v = Math.floor(idx / 2);
                                s3 = idx % 2;
                                v <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS
                                    ? states.push({
                                          state: v,
                                          lift:
                                              0 == s3
                                                  ? BattleConfg.UNIT_STATUS_LIFT.UP
                                                  : BattleConfg.UNIT_STATUS_LIFT.DOWN,
                                      })
                                    : states.push({
                                          state: v,
                                          remove: 0 == s3,
                                      });
                            }
                        } catch (e_20_1) {
                            e_20 = {
                                error: e_20_1,
                            };
                        } finally {
                            try {
                                idxs_1_1 && !idxs_1_1.done && (_d = idxs_1.return) && _d.call(idxs_1);
                            } finally {
                                if (e_20) throw e_20.error;
                            }
                        }
                        setCharInfoBykey(delegate.g_charinfo, target, 'states', states);
                    }
                } catch (e_19_1) {
                    e_19 = {
                        error: e_19_1,
                    };
                } finally {
                    try {
                        targets_3_1 && !targets_3_1.done && (_c = targets_3.return) && _c.call(targets_3);
                    } finally {
                        if (e_19) throw e_19.error;
                    }
                }
                return [3, 26];
            case 10:
                targets = delegate.filterMagicEffareaUnit(src, dsc, magicIdx, 1);
                magic_idxs = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EXTEND_DATA);
                p2 = dsc.pos();
                ps = Model.instance().hitareaPoints(Config.ATTACK_RANGE.BU_BING);
                ps.unshift([0, 0]);
                i_1 = 0;
                _h.label = 11;
            case 11:
                _h.trys.push([11, 16, 17, 18]);
                ((ps_1 = ((e_17 = void 0), __values(ps))), (ps_1_1 = ps_1.next()));
                _h.label = 12;
            case 12:
                if (!!ps_1_1.done) return [3, 15];
                p3 = ps_1_1.value;
                c = delegate.searchUnitByPos(p2.x + p3[0], p2.y + p3[1], 1);
                if (!c) return [3, 14];
                if (-1 == targets.indexOf(c)) return [3, 14];
                return [4, _magicProcess(delegate, helper, magic_idxs[i_1], src, [c], flag)];
            case 13:
                _h.sent();
                i_1++;
                _h.label = 14;
            case 14:
                ps_1_1 = ps_1.next();
                return [3, 12];
            case 15:
                return [3, 18];
            case 16:
                e_17_1 = _h.sent();
                e_17 = {
                    error: e_17_1,
                };
                return [3, 18];
            case 17:
                try {
                    ps_1_1 && !ps_1_1.done && (_e = ps_1.return) && _e.call(ps_1);
                } finally {
                    if (e_17) throw e_17.error;
                }
                return [7];
            case 18:
                return [3, 26];
            case 19:
                random_target = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.RANDOM_TARGET) || 0;
                if (!(random_target > 0)) return [3, 24];
                targets_5 = delegate.filterMagicEffareaUnit(src, src, magicIdx);
                if (!targets_5) return [3, 26];
                i_2 = 0;
                _h.label = 20;
            case 20:
                if (!(i_2 < random_target)) return [3, 23];
                newTargets = [];
                try {
                    for (
                        targets_4 = ((e_21 = void 0), __values(targets_5)), targets_4_1 = targets_4.next();
                        !targets_4_1.done;
                        targets_4_1 = targets_4.next()
                    ) {
                        t = targets_4_1.value;
                        if (!t.isExist()) continue;
                        newTargets.push(t);
                    }
                } catch (e_21_1) {
                    e_21 = {
                        error: e_21_1,
                    };
                } finally {
                    try {
                        targets_4_1 && !targets_4_1.done && (_f = targets_4.return) && _f.call(targets_4);
                    } finally {
                        if (e_21) throw e_21.error;
                    }
                }
                len = newTargets.length;
                if (len < 1) return [3, 23];
                target = newTargets[Tool.random(0, len - 1)];
                return [4, _magicProcess(delegate, helper, magicIdx, src, [target], flag)];
            case 21:
                _h.sent();
                _h.label = 22;
            case 22:
                i_2++;
                return [3, 20];
            case 23:
                return [3, 26];
            case 24:
                targets = void 0;
                do {
                    all_screen = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.ALL_SCREEN);
                    if (all_screen) {
                        targets = delegate.filterMagicHitareaUnit(src, magicIdx);
                        break;
                    }
                    targets = [dsc];
                    targets9 = delegate.filterMagicEffareaUnit(src, dsc, magicIdx);
                    if (targets9)
                        try {
                            for (
                                targets9_1 = ((e_22 = void 0), __values(targets9)), targets9_1_1 = targets9_1.next();
                                !targets9_1_1.done;
                                targets9_1_1 = targets9_1.next()
                            ) {
                                t = targets9_1_1.value;
                                targets.push(t);
                            }
                        } catch (e_22_1) {
                            e_22 = {
                                error: e_22_1,
                            };
                        } finally {
                            try {
                                targets9_1_1 && !targets9_1_1.done && (_g = targets9_1.return) && _g.call(targets9_1);
                            } finally {
                                if (e_22) throw e_22.error;
                            }
                        }
                } while (false);
                return [4, _magicProcess(delegate, helper, magicIdx, src, targets, flag)];
            case 25:
                _h.sent();
                return [3, 26];
            case 26:
                if (dsc && !dsc.isExist()) return [3, 28];
                _h.label = 27;
            case 27:
                i++;
                return [3, 1];
            case 28:
                index = delegate.g_charinfo.index;
                index.push(index.shift());
                delegate.enableNotify = false;
                return [2];
        }
    });

    let __cor_res_2 = __cor_gen_2.next();

    while (!__cor_res_2.done) {
        const __cor_val_2 = __cor_res_2.value;

        if (__cor_val_2 && typeof __cor_val_2.then === 'function') {
            try {
                __cor_res_2 = __cor_gen_2.next(await __cor_val_2);
            } catch (__cor_err_2) {
                __cor_res_2 = __cor_gen_2.throw(__cor_err_2);
            }
        } else {
            __cor_res_2 = __cor_gen_2.next(await helper.wait());
        }
    }

    return __cor_res_2.value;
}
async function playMeff(delegate, helper, charinfo, func) {
    if (!charinfo.hasOwnProperty('index')) return;
    const index = charinfo.index;
    let first = true;
    let n = 0;
    const cs = [];
    for (const idx of index) {
        cs.push(delegate.unit(idx));
    }
    delegate.sortUnits(cs);
    let needCall = false;
    for (const c of cs) {
        const info = charinfo[String(c.unit().id())];
        if (!info.hasOwnProperty('meff')) continue;
        const meff = info.meff;
        delete info.meff;
        n++;
        const target = info.c;
        delegate.meff(
            target.node().position,
            meff,
            function () {
                if (first) {
                    first = false;
                    needCall || (func && func(info));
                    helper.next();
                }
            },
            function () {
                if (func) {
                    needCall = true;
                    func(info);
                }
                target.showHarmNum(info);
                let anime = BattleConfg.BATTLE_ACTION.SHOU_GONG_JI;
                info.hasOwnProperty('anime') && (anime = info.anime);
                target.setAction2(anime);
            },
        );
    }
    if (n < 1) return;
    await helper.wait();
    delegate.scheduleOnce(function () {
        helper.next();
    }, 1);
    await helper.wait();
    for (const idx of index) {
        const info = charinfo[String(idx)];
        const target = info.c;
        if (info.hasOwnProperty('miss')) {
            delete info.miss;
            const meff = Model.instance().meff('miss');
            delegate.meff(
                target.node().position,
                meff,
                function () {
                    helper.next();
                },
                null,
            );
            await helper.wait();
        }
        target.clsHarmNum();
        target.defaultAction();
    }
}
function _count_magic_harm(delegate, src, target, magicIdx, flag) {
    var harm7 = src.count_magicHarm(magicIdx, target);
    if (flag & BattleConfg.ATTACK_FLAG.LIANJI) {
        var fslj = delegate.unit_magic.unit().skill(Config.SKILL_TYPE.FSLJ);
        var harm2 = harm7;
        harm7 = Math.floor((harm7 * fslj.v) / 100);
        delegate.notify(
            3,
            src.unit().name() +
                ' 发动【' +
                fslj.name +
                '】，基础伤害为' +
                harm2 +
                '，法术连击伤害比例为' +
                fslj.v +
                '%，伤害为：' +
                harm7,
        );
    }
    return harm7;
}
async function _magicProcess(delegate, helper, magicIdx, src, targets, flag) {
    var srcInfo, dscInfo, stateInfo, magicType, meff, meff2, targets_6, targets_6_1, target, harm7, rate, max_v, key, rate, miss, v, rate, states, ary, ary_1, ary_1_1, v_6, v, hitarea, states, miss, i, harm, i, item, arys, arys_1, arys_1_1, ary, e_26_1;
    var e_27, _a, e_28, _b, e_26, _c;

    const __cor_gen_3 = __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (targets.length < 1) return [3, 12];
                srcInfo = {};
                dscInfo = {};
                stateInfo = {};
                magicType = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.TYPE);
                meff = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.MEFF);
                meff2 = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.MEFF2);
                try {
                    for (
                        targets_6 = ((e_27 = void 0), __values(targets)), targets_6_1 = targets_6.next();
                        !targets_6_1.done;
                        targets_6_1 = targets_6.next()
                    ) {
                        target = targets_6_1.value;
                        delegate.centerUnit(target, 1);
                        harm7 = 0;
                        switch (magicType) {
                            case Config.MAGIC_TYPE.GONG_HUO:
                            case Config.MAGIC_TYPE.GONG_SHUI:
                            case Config.MAGIC_TYPE.GONG_DI:
                            case Config.MAGIC_TYPE.GONG_FENG:
                            case Config.MAGIC_TYPE.LEI_JI:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                rate = src.count_magic_hitRate(target, magicIdx);
                                if (Tool.random(0, 100) >= rate || target.hp_cur() < 1) {
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                    break;
                                }
                                harm7 = _count_magic_harm(delegate, src, target, magicIdx, flag);
                                harm7 = Instance.range(harm7, 1, target.hp_cur());
                                setCharInfoBykey(dscInfo, target, 'hp_add', -harm7);
                                setCharInfoBykey(
                                    delegate.g_charinfo,
                                    target,
                                    'hj_exp_add',
                                    delegate.count_hjExp(target, src, harm7),
                                );
                                break;
                            case Config.MAGIC_TYPE.XISHOU_MP:
                            case Config.MAGIC_TYPE.XI_XUE:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                max_v = void 0;
                                key = void 0;
                                if (magicType == Config.MAGIC_TYPE.XISHOU_MP) {
                                    max_v = target.mp_cur();
                                    key = 'mp_add';
                                } else {
                                    max_v = target.hp_cur();
                                    key = 'hp_add';
                                }
                                rate = src.count_magic_hitRate(target, magicIdx);
                                if (Tool.random(0, 100) >= rate || max_v < 1) {
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                    break;
                                }
                                harm7 = _count_magic_harm(delegate, src, target, magicIdx, flag);
                                harm7 = Instance.range(harm7, 1, max_v);
                                setCharInfoBykey(srcInfo, src, 'meff', meff2);
                                setCharInfoBykey(srcInfo, src, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                                setCharInfoBykey(dscInfo, target, key, -harm7);
                                setCharInfoBykey(srcInfo, src, key, harm7);
                                setCharInfoBykey(
                                    delegate.g_charinfo,
                                    target,
                                    'hj_exp_add',
                                    delegate.count_hjExp(target, src, harm7),
                                );
                                break;
                            case Config.MAGIC_TYPE.QIANGXING:
                                setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                            case Config.MAGIC_TYPE.NENGLI_XJ:
                            case Config.MAGIC_TYPE.MABI:
                            case Config.MAGIC_TYPE.SHUAIQI:
                            case Config.MAGIC_TYPE.FENGZHOU:
                            case Config.MAGIC_TYPE.ZHONGDU:
                            case Config.MAGIC_TYPE.HUNLUAN:
                            case Config.MAGIC_TYPE.FANGYU_XJ:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                if (magicType == Config.MAGIC_TYPE.ZHONGDU || magicType == Config.MAGIC_TYPE.MABI) {
                                    if (Tool.random(0, 100) < src.count_magic_hitRate(target, magicIdx)) {
                                        harm7 = _count_magic_harm(delegate, src, target, magicIdx, flag);
                                        harm7 = Instance.range(harm7, 1, target.hp_cur());
                                        setCharInfoBykey(dscInfo, target, 'hp_add', -harm7);
                                    }
                                    setCharInfoBykey(
                                        delegate.g_charinfo,
                                        target,
                                        'hj_exp_add',
                                        delegate.count_hjExp(target, src, harm7),
                                    );
                                }
                                miss = false;
                                do {
                                    v = target.unit().skill(Config.SKILL_TYPE.JIANTI);
                                    if (
                                        v &&
                                        magicType >= Config.MAGIC_TYPE.HUNLUAN &&
                                        magicType <= Config.MAGIC_TYPE.FENGZHOU
                                    ) {
                                        miss = true;
                                        delegate.notify(
                                            3,
                                            target.unit().name() +
                                                ' 发动【' +
                                                v.name +
                                                '】，不受异常',
                                        );
                                        break;
                                    }
                                    rate = src.count_magic_hitRate(target, magicIdx);
                                    miss = Tool.random(0, 100) >= rate;
                                } while (false);
                                do {
                                    if (!miss) {
                                        states = [];
                                        switch (magicType) {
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
                                                    lift: BattleConfg.UNIT_STATUS_LIFT.DOWN,
                                                });
                                                break;
                                            case Config.MAGIC_TYPE.SHUAIQI:
                                                ary = [
                                                    BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                                                    BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                                                    BattleConfg.BATTLE_UNIT_STATUS.SPR_STATUS,
                                                    BattleConfg.BATTLE_UNIT_STATUS.CRI_STATUS,
                                                    BattleConfg.BATTLE_UNIT_STATUS.MOR_STATUS,
                                                    BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS,
                                                ];
                                                try {
                                                    for (
                                                        ary_1 = ((e_28 = void 0), __values(ary)),
                                                            ary_1_1 = ary_1.next();
                                                        !ary_1_1.done;
                                                        ary_1_1 = ary_1.next()
                                                    ) {
                                                        v_6 = ary_1_1.value;
                                                        states.push({
                                                            state: v_6,
                                                            lift: BattleConfg.UNIT_STATUS_LIFT.DOWN,
                                                        });
                                                    }
                                                } catch (e_28_1) {
                                                    e_28 = {
                                                        error: e_28_1,
                                                    };
                                                } finally {
                                                    try {
                                                        ary_1_1 &&
                                                            !ary_1_1.done &&
                                                            (_b = ary_1.return) &&
                                                            _b.call(ary_1);
                                                    } finally {
                                                        if (e_28) throw e_28.error;
                                                    }
                                                }
                                                break;
                                            case Config.MAGIC_TYPE.MABI:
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
                                                states.push({
                                                    state: BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                                                });
                                                break;
                                            case Config.MAGIC_TYPE.QIANGXING:
                                                v = target.unit().skill(Config.SKILL_TYPE.TIANZI);
                                                if (v) {
                                                    delegate.notify(
                                                        3,
                                                        target.unit().name() +
                                                            ' 发动【' +
                                                            v.name +
                                                            '】，提升移动速度失败',
                                                    );
                                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                                    setCharInfoBykey(
                                                        dscInfo,
                                                        target,
                                                        'anime',
                                                        BattleConfg.BATTLE_ACTION.FANG_YU,
                                                    );
                                                    break;
                                                }
                                                states.push({
                                                    state: BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS,
                                                    lift: BattleConfg.UNIT_STATUS_LIFT.UP,
                                                });
                                                setCharInfoBykey(
                                                    srcInfo,
                                                    target,
                                                    'anime',
                                                    BattleConfg.BATTLE_ACTION.JU_QI_WU_QI,
                                                );
                                        }
                                        if (states.length > 0) {
                                            setCharInfoBykey(stateInfo, target, 'states', states);
                                            break;
                                        }
                                    }
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                } while (false);
                                break;
                            case Config.MAGIC_TYPE.MEIHUO:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                setCharInfoBykey(stateInfo, target, 'state', {
                                    state: BattleConfg.BATTLE_UNIT_STATUS.MS_STATUS,
                                });
                                break;
                            case Config.MAGIC_TYPE.HUIFU_MP:
                                harm7 = 1;
                                do {
                                    hitarea = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.HITAREA);
                                    if (hitarea == Config.ATTACK_RANGE.SELF) {
                                        setCharInfoBykey(dscInfo, target, 'meff', meff);
                                        harm7 = Model.instance().magicData(magicIdx, Config.MAGIC_ATTR_NAME.EFFECT);
                                        if (target.hp_cur() > harm7 && src.mp_cur() < src.mp()) {
                                            setCharInfoBykey(dscInfo, target, 'hp_add', -harm7);
                                            setCharInfoBykey(srcInfo, src, 'meff', meff2);
                                            setCharInfoBykey(srcInfo, src, 'mp_add', Math.floor(harm7 / 1.6));
                                            setCharInfoBykey(
                                                srcInfo,
                                                src,
                                                'anime',
                                                BattleConfg.BATTLE_ACTION.JU_QI_WU_QI,
                                            );
                                            break;
                                        }
                                    } else {
                                        setCharInfoBykey(dscInfo, target, 'meff', meff);
                                        harm7 = _count_magic_harm(delegate, src, target, magicIdx, flag);
                                        harm7 = Instance.range(harm7, 0, target.mp_lose());
                                        if (harm7 > 0) {
                                            setCharInfoBykey(dscInfo, target, 'mp_add', harm7);
                                            setCharInfoBykey(
                                                dscInfo,
                                                target,
                                                'anime',
                                                BattleConfg.BATTLE_ACTION.JU_QI_WU_QI,
                                            );
                                            break;
                                        }
                                    }
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                } while (false);
                                break;
                            case Config.MAGIC_TYPE.HUIFU_HP:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                harm7 = _count_magic_harm(delegate, src, target, magicIdx, flag);
                                harm7 = Instance.range(harm7, 0, target.hp_lose());
                                if (0 == harm7) {
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                    break;
                                }
                                setCharInfoBykey(dscInfo, target, 'hp_add', harm7);
                                setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                                break;
                            case Config.MAGIC_TYPE.BAIHU:
                            case Config.MAGIC_TYPE.HUIGUI:
                            case Config.MAGIC_TYPE.JUEXING:
                                setCharInfoBykey(dscInfo, target, 'meff', meff);
                                states = [];
                                miss = false;
                                switch (magicType) {
                                    case Config.MAGIC_TYPE.JUEXING:
                                        for (
                                            i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                                            i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                                            i++
                                        ) {
                                            if (target.status(i) == BattleConfg.UNIT_STATUS_LIFT.NORMAL) continue;
                                            states.push({
                                                state: i,
                                                remove: true,
                                            });
                                        }
                                        states.length < 1 && (miss = true);
                                        break;
                                    case Config.MAGIC_TYPE.HUIGUI:
                                        target.isAction()
                                            ? states.push({
                                                  state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                                                  remove: true,
                                              })
                                            : (miss = true);
                                        break;
                                    case Config.MAGIC_TYPE.BAIHU:
                                        harm = target.hp_lose();
                                        harm > 0 && setCharInfoBykey(dscInfo, target, 'hp_add', harm);
                                        for (
                                            i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                                            i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                                            i++
                                        )
                                            target.status(i) != BattleConfg.UNIT_STATUS_LIFT.NORMAL &&
                                                states.push({
                                                    state: i,
                                                    remove: true,
                                                });
                                        harm < 1 && states.length < 1 && (miss = true);
                                }
                                if (miss) {
                                    setCharInfoBykey(dscInfo, target, 'miss', true);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.FANG_YU);
                                } else {
                                    setCharInfoBykey(stateInfo, target, 'states', states);
                                    setCharInfoBykey(dscInfo, target, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                                }
                        }
                        item = src.unit().equip(Config.ITEM_CATEGORY.WEAPONS);
                        item &&
                            Model.instance().itemData(item.id(), Config.ITEM_ATTR_NAME.MAGIC_ADD_EXP) &&
                            setCharInfoBykey(
                                delegate.g_charinfo,
                                src,
                                'wq_exp_add',
                                delegate.count_wqExp(src, target, harm7),
                            );
                        setCharInfoBykey(delegate.g_charinfo, src, 'exp_add', delegate.count_exp(src, target));
                        target.isDeath() &&
                            setCharInfoBykey(delegate.g_charinfo, src, 'fz_exp_add', delegate.count_skill(src, target));
                    }
                } catch (e_27_1) {
                    e_27 = {
                        error: e_27_1,
                    };
                } finally {
                    try {
                        targets_6_1 && !targets_6_1.done && (_a = targets_6.return) && _a.call(targets_6);
                    } finally {
                        if (e_27) throw e_27.error;
                    }
                }
                arys = [dscInfo, srcInfo];
                _d.label = 1;
            case 1:
                _d.trys.push([1, 6, 7, 8]);
                ((arys_1 = ((e_26 = void 0), __values(arys))), (arys_1_1 = arys_1.next()));
                _d.label = 2;
            case 2:
                if (!!arys_1_1.done) return [3, 5];
                ary = arys_1_1.value;
                return [
                    4,
                    playMeff(delegate, helper, ary, function (info) {
                        var target = info.c;
                        if (info.hasOwnProperty('hp_add')) {
                            var harm7 = info.hp_add;
                            do {
                                if (harm7 < 0) {
                                    var v = delegate.testGuangHuan(target, Config.SKILL_TYPE.HUZHU, 5);
                                    if (v) {
                                        var c = v.c;
                                        v = v.v;
                                        if (target.unit().id() == v.unit) {
                                            delegate.notify(
                                                3,
                                                c.unit().name() +
                                                    ' 发动【' +
                                                    v.name +
                                                    '】，代替' +
                                                    target.unit().name() +
                                                    '损失HP ' +
                                                    Math.abs(harm7),
                                            );
                                            setCharInfoBykey(delegate.g_charinfo, c, 'hp', c.hp_cur());
                                            c.addHpCur(harm7);
                                            break;
                                        }
                                    }
                                }
                                setCharInfoBykey(delegate.g_charinfo, target, 'hp', target.hp_cur());
                                target.addHpCur(harm7);
                            } while (false);
                        }
                        if (info.hasOwnProperty('mp_add')) {
                            setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                            target.addMpCur(info.mp_add);
                        }
                    }),
                ];
            case 3:
                _d.sent();
                _d.label = 4;
            case 4:
                arys_1_1 = arys_1.next();
                return [3, 2];
            case 5:
                return [3, 8];
            case 6:
                e_26_1 = _d.sent();
                e_26 = {
                    error: e_26_1,
                };
                return [3, 8];
            case 7:
                try {
                    arys_1_1 && !arys_1_1.done && (_c = arys_1.return) && _c.call(arys_1);
                } finally {
                    if (e_26) throw e_26.error;
                }
                return [7];
            case 8:
                targets.push(src);
                return [4, _ji_jiu(delegate, helper, targets)];
            case 9:
                _d.sent();
                return [4, _jiesuan(delegate, helper, stateInfo)];
            case 10:
                _d.sent();
                _d.label = 11;
            case 11:
                false;
                _d.label = 12;
            case 12:
                return [2];
        }
    });

    let __cor_res_3 = __cor_gen_3.next();

    while (!__cor_res_3.done) {
        const __cor_val_3 = __cor_res_3.value;

        if (__cor_val_3 && typeof __cor_val_3.then === 'function') {
            try {
                __cor_res_3 = __cor_gen_3.next(await __cor_val_3);
            } catch (__cor_err_3) {
                __cor_res_3 = __cor_gen_3.throw(__cor_err_3);
            }
        } else {
            __cor_res_3 = __cor_gen_3.next(await helper.wait());
        }
    }

    return __cor_res_3.value;
}
async function _downMoveItem(delegate, helper, node, item) {
    if (item) {
        const url = 'Global/texture/Item/' + item.icon() + '-1';
        const sp2_1 = node.getComponent(cc.Sprite);
        delegate.loadByUrl(
            function (data) {
                if (data.err) return;
                sp2_1.spriteFrame = data.ret;
                helper.next();
            },
            url,
            cc.SpriteFrame,
        );
        await helper.wait();
    }
    node.runAction(
        cc.sequence(
            cc.moveBy(0.3, cc.v2(0, -16)),
            cc.callFunc(function () {
                node.destroy();
                helper.next();
            }),
        ),
    );
    await helper.wait();
}
async function _upMoveItem(delegate, helper, c, item) {
    c.setAction2(BattleConfg.BATTLE_ACTION.JU_QI_WU_QI, {
        func: function () {
            helper.next();
        },
    });
    await helper.wait();
    const node = new cc.Node();
    node.parent = c.node();
    node.zIndex = 3;
    const sp2 = node.addComponent(cc.Sprite);
    sp2.trim = false;
    sp2.type = cc.Sprite.Type.SIMPLE;
    sp2.sizeMode = cc.Sprite.SizeMode.RAW;
    if (item) {
        const url = 'Global/texture/Item/' + item.icon() + '-1';
        delegate.loadByUrl(
            function (data) {
                if (data.err) return;
                sp2.spriteFrame = data.ret;
                helper.next();
            },
            url,
            cc.SpriteFrame,
        );
        await helper.wait();
    }
    node.runAction(
        cc.sequence(
            cc.moveBy(0.3, cc.v2(0, 16)),
            cc.callFunc(function () {
                helper.next();
            }),
        ),
    );
    await helper.wait();
    return node;
}
async function _usePro(delegate, helper, unit, target, item, func2) {
    var err, _loop_5, state_3;

    const __cor_gen_4 = __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                err = 0;
                _loop_5 = async function() {
                    var node, spr, skills, skill, full_hp_mp, type, _a, value, value, ary, idx, v, b, vs, vs_1, vs_1_1, v, vs_2, vs_2_1, v, states, i, keys, state, ret, phase, new_arm, unit_2, magics1, magics2, learn_magics, idxs, magics1_2, magics1_2_1, id, magics2_2, magics2_2_1, id, avatar_1, learn_magics_2, learn_magics_2_1, idx, data, e_29_1, cv, mv;
                    var e_30, _b, e_31, _c, e_32, _d, e_33, _e, e_29, _f;

                    const __cor_gen_5 = __generator(this, function (_g) {
                        switch (_g.label) {
                            case 0:
                                node = new cc.Node();
                                unit.addChild(node);
                                spr = node.addComponent(cc.Sprite);
                                delegate.loadByUrl(
                                    function (data) {
                                        if (data.err) return;
                                        spr.spriteFrame = data.ret;
                                        helper.next();
                                    },
                                    'Global/texture/Item/' + item.icon() + '-1',
                                    cc.SpriteFrame,
                                );
                                return [4];
                            case 1:
                                _g.sent();
                                unit.setAction2(BattleConfg.BATTLE_ACTION.JU_QI_WU_QI, {
                                    loop: false,
                                    dir: unit.countDir(target),
                                });
                                delegate.playSoundEffect(Config.SOUND_INDEX.USER_PROC);
                                node.runAction(
                                    cc.sequence(
                                        cc.moveBy(0.5, cc.v2(0, 12)),
                                        cc.callFunc(function () {
                                            helper.next();
                                        }),
                                    ),
                                );
                                return [4];
                            case 2:
                                _g.sent();
                                node.position = cc.v3(0, 0);
                                node.parent = target.node();
                                node.runAction(
                                    cc.sequence(
                                        cc.fadeOut(1),
                                        cc.callFunc(function (sender) {
                                            sender.destroy();
                                            unit.defaultAction();
                                            helper.next();
                                        }),
                                    ),
                                );
                                return [4];
                            case 3:
                                _g.sent();
                                skills = item.skills();
                                skill = skills[0];
                                full_hp_mp = false;
                                type = skill.i;
                                _a = type;
                                switch (_a) {
                                    case Config.SKILL_TYPE.HUIFUHP:
                                        return [3, 4];
                                    case Config.SKILL_TYPE.HUIFUMP:
                                        return [3, 7];
                                    case Config.SKILL_TYPE.ZLHL:
                                    case Config.SKILL_TYPE.ZLZD:
                                    case Config.SKILL_TYPE.ZLMB:
                                    case Config.SKILL_TYPE.ZLJZ:
                                        return [3, 10];
                                    case Config.SKILL_TYPE.HFZT:
                                        return [3, 13];
                                    case Config.SKILL_TYPE.WQHF:
                                        return [3, 16];
                                    case Config.SKILL_TYPE.WLSS:
                                    case Config.SKILL_TYPE.ZLSS:
                                    case Config.SKILL_TYPE.TSLSS:
                                    case Config.SKILL_TYPE.MJLSS:
                                    case Config.SKILL_TYPE.YDSS:
                                        return [3, 17];
                                    case Config.SKILL_TYPE.BZSS:
                                        return [3, 18];
                                }
                                return [3, 34];
                            case 4:
                                if (!(target.hp_cur() >= target.hp())) return [3, 6];
                                delegate.info2('不能再恢复HP了', function () {
                                    helper.next();
                                });
                                return [4];
                            case 5:
                                _g.sent();
                                err = 1;
                                return [3, 34];
                            case 6:
                                value = skill.v;
                                value < 1 && (value = target.hp());
                                setCharInfoBykey(delegate.g_charinfo, target, 'hp', target.hp_cur());
                                value = Math.min(value, target.hp() - target.hp_cur());
                                target.addHpCur(value);
                                return [3, 34];
                            case 7:
                                if (!(target.mp_cur() >= target.mp())) return [3, 9];
                                delegate.info2('不能再恢复MP了', function () {
                                    helper.next();
                                });
                                return [4];
                            case 8:
                                _g.sent();
                                err = 1;
                                return [3, 34];
                            case 9:
                                value = skill.v;
                                value < 1 && (value = target.mp());
                                setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                                value = Math.min(value, target.mp() - target.mp_cur());
                                target.addMpCur(value);
                                return [3, 34];
                            case 10:
                                ary = [
                                    BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS,
                                ];
                                idx = type - Config.SKILL_TYPE.ZLHL;
                                v = ary[idx];
                                if (!(target.status(v) == BattleConfg.UNIT_STATUS_LIFT.NORMAL)) return [3, 12];
                                delegate.info2(
                                    '目标无' + Model.instance().stateExInfoByIdx(ary[idx]).name,
                                    function () {
                                        helper.next();
                                    },
                                );
                                return [4];
                            case 11:
                                _g.sent();
                                err = 1;
                                return [3, 34];
                            case 12:
                                setCharInfoBykey(delegate.g_charinfo, target, 'state', {
                                    state: v,
                                    remove: true,
                                });
                                return [3, 34];
                            case 13:
                                b = false;
                                vs = [
                                    BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.MB_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.FZ_STATUS,
                                ];
                                try {
                                    for (
                                        vs_1 = ((e_30 = void 0), __values(vs)), vs_1_1 = vs_1.next();
                                        !vs_1_1.done;
                                        vs_1_1 = vs_1.next()
                                    ) {
                                        v = vs_1_1.value;
                                        if (target.status(v) != BattleConfg.UNIT_STATUS_LIFT.NORMAL) {
                                            b = true;
                                            break;
                                        }
                                    }
                                } catch (e_30_1) {
                                    e_30 = {
                                        error: e_30_1,
                                    };
                                } finally {
                                    try {
                                        vs_1_1 && !vs_1_1.done && (_b = vs_1.return) && _b.call(vs_1);
                                    } finally {
                                        if (e_30) throw e_30.error;
                                    }
                                }
                                if (!!b) return [3, 15];
                                delegate.info2('目标没有异常状态', function () {
                                    helper.next();
                                });
                                return [4];
                            case 14:
                                _g.sent();
                                err = 1;
                                return [3, 34];
                            case 15:
                                try {
                                    for (
                                        vs_2 = ((e_31 = void 0), __values(vs)), vs_2_1 = vs_2.next();
                                        !vs_2_1.done;
                                        vs_2_1 = vs_2.next()
                                    ) {
                                        v = vs_2_1.value;
                                        setCharInfoBykey(delegate.g_charinfo, target, 'state', {
                                            state: v,
                                            remove: true,
                                        });
                                    }
                                } catch (e_31_1) {
                                    e_31 = {
                                        error: e_31_1,
                                    };
                                } finally {
                                    try {
                                        vs_2_1 && !vs_2_1.done && (_c = vs_2.return) && _c.call(vs_2);
                                    } finally {
                                        if (e_31) throw e_31.error;
                                    }
                                }
                                return [3, 34];
                            case 16:
                                states = [];
                                for (i = 0; i <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS; i++)
                                    states.push({
                                        state: i,
                                        remove: true,
                                    });
                                setCharInfoBykey(delegate.g_charinfo, target, 'states', states);
                                full_hp_mp = true;
                                return [3, 34];
                            case 17:
                                keys = [
                                    BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.SPR_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.CRI_STATUS,
                                    BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS,
                                ];
                                state = keys[type - Config.SKILL_TYPE.WLSS];
                                setCharInfoBykey(delegate.g_charinfo, target, 'state', {
                                    state: state,
                                    lift: 2,
                                });
                                return [3, 34];
                            case 18:
                                ret = target.unit().canUpgreadArm();
                                if (!(ret < 1)) return [3, 20];
                                delegate.info2(
                                    0 == ret
                                        ? '不能提升兵种'
                                        : '等级达到' +
                                              Math.abs(ret) +
                                              '级，才能提升兵种。',
                                    function () {
                                        helper.next();
                                    },
                                );
                                return [4];
                            case 19:
                                _g.sent();
                                err = 1;
                                return [3, 34];
                            case 20:
                                phase = ret >> 8;
                                new_arm = 255 & ret;
                                target.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_QUAN_JU_DAO, {
                                    func: function () {
                                        helper.next();
                                    },
                                });
                                return [4];
                            case 21:
                                _g.sent();
                                delegate.playSoundEffect(Config.SOUND_INDEX.unit_UPGRADE);
                                target.setAction2(BattleConfg.BATTLE_ACTION.JUDAO_HL_IN, {
                                    func: function () {
                                        helper.next();
                                    },
                                });
                                return [4];
                            case 22:
                                _g.sent();
                                unit_2 = target.unit();
                                magics1 = unit_2.magics();
                                unit_2.setArm(new_arm);
                                unit_2.modify(true);
                                magics2 = unit_2.magics();
                                learn_magics = new Set();
                                if (magics2.length != magics1.length) {
                                    idxs = new Set();
                                    try {
                                        for (
                                            magics1_2 = ((e_32 = void 0), __values(magics1)),
                                                magics1_2_1 = magics1_2.next();
                                            !magics1_2_1.done;
                                            magics1_2_1 = magics1_2.next()
                                        ) {
                                            id = magics1_2_1.value;
                                            idxs.add(id);
                                        }
                                    } catch (e_32_1) {
                                        e_32 = {
                                            error: e_32_1,
                                        };
                                    } finally {
                                        try {
                                            magics1_2_1 &&
                                                !magics1_2_1.done &&
                                                (_d = magics1_2.return) &&
                                                _d.call(magics1_2);
                                        } finally {
                                            if (e_32) throw e_32.error;
                                        }
                                    }
                                    try {
                                        for (
                                            magics2_2 = ((e_33 = void 0), __values(magics2)),
                                                magics2_2_1 = magics2_2.next();
                                            !magics2_2_1.done;
                                            magics2_2_1 = magics2_2.next()
                                        ) {
                                            id = magics2_2_1.value;
                                            if (idxs.has(id)) continue;
                                            learn_magics.add(id);
                                        }
                                    } catch (e_33_1) {
                                        e_33 = {
                                            error: e_33_1,
                                        };
                                    } finally {
                                        try {
                                            magics2_2_1 &&
                                                !magics2_2_1.done &&
                                                (_e = magics2_2.return) &&
                                                _e.call(magics2_2);
                                        } finally {
                                            if (e_33) throw e_33.error;
                                        }
                                    }
                                }
                                avatar_1 = BattleUnit.countBattleAvatar2(unit_2, phase, target.type());
                                delegate._loadUnitRes(avatar_1, function (res) {
                                    target.changeAvatar(avatar_1, res);
                                    helper.next();
                                });
                                return [4];
                            case 23:
                                _g.sent();
                                target.setAction2(BattleConfg.BATTLE_ACTION.JUDAO_HL_OUT, {
                                    func: function () {
                                        helper.next();
                                    },
                                });
                                return [4];
                            case 24:
                                _g.sent();
                                delegate.info2(
                                    unit_2.name() + '的兵种提升为' + unit_2.armName(),
                                    function () {
                                        helper.next();
                                    },
                                );
                                return [4];
                            case 25:
                                _g.sent();
                                _g.label = 26;
                            case 26:
                                _g.trys.push([26, 31, 32, 33]);
                                ((learn_magics_2 = ((e_29 = void 0), __values(learn_magics))),
                                    (learn_magics_2_1 = learn_magics_2.next()));
                                _g.label = 27;
                            case 27:
                                if (!!learn_magics_2_1.done) return [3, 30];
                                idx = learn_magics_2_1.value;
                                data = Model.instance().magicData(idx, Config.MAGIC_ATTR_NAME.NAME);
                                delegate.info2(
                                    '学会了法术「' + data.name + '」！',
                                    function () {
                                        helper.next();
                                    },
                                );
                                return [4];
                            case 28:
                                _g.sent();
                                _g.label = 29;
                            case 29:
                                learn_magics_2_1 = learn_magics_2.next();
                                return [3, 27];
                            case 30:
                                return [3, 33];
                            case 31:
                                e_29_1 = _g.sent();
                                e_29 = {
                                    error: e_29_1,
                                };
                                return [3, 33];
                            case 32:
                                try {
                                    learn_magics_2_1 &&
                                        !learn_magics_2_1.done &&
                                        (_f = learn_magics_2.return) &&
                                        _f.call(learn_magics_2);
                                } finally {
                                    if (e_29) throw e_29.error;
                                }
                                return [7];
                            case 33:
                                target.defaultAction();
                                full_hp_mp = true;
                                return [3, 34];
                            case 34:
                                if (err) return [2, 'break'];
                                if (full_hp_mp) {
                                    cv = target.hp_cur();
                                    mv = target.hp();
                                    if (cv < mv) {
                                        setCharInfoBykey(delegate.g_charinfo, target, 'hp', cv);
                                        target.addHpCur(mv - cv);
                                    }
                                    cv = target.mp_cur();
                                    mv = target.mp();
                                    if (cv < mv) {
                                        setCharInfoBykey(delegate.g_charinfo, target, 'mp', cv);
                                        target.addMpCur(mv - cv);
                                    }
                                }
                                return [2];
                        }
                    });

                    let __cor_res_5 = __cor_gen_5.next();

                    while (!__cor_res_5.done) {
                        const __cor_val_5 = __cor_res_5.value;

                        if (__cor_val_5 && typeof __cor_val_5.then === 'function') {
                            try {
                                __cor_res_5 = __cor_gen_5.next(await __cor_val_5);
                            } catch (__cor_err_5) {
                                __cor_res_5 = __cor_gen_5.throw(__cor_err_5);
                            }
                        } else {
                            __cor_res_5 = __cor_gen_5.next(await helper.wait());
                        }
                    }

                    return __cor_res_5.value;
                };
                _a.label = 1;
            case 1:
                return [4, _loop_5()];
            case 2:
                state_3 = _a.sent();
                if ('break' === state_3) return [3, 4];
                _a.label = 3;
            case 3:
                false;
                _a.label = 4;
            case 4:
                func2 && func2(err);
                return [2];
        }
    });

    let __cor_res_4 = __cor_gen_4.next();

    while (!__cor_res_4.done) {
        const __cor_val_4 = __cor_res_4.value;

        if (__cor_val_4 && typeof __cor_val_4.then === 'function') {
            try {
                __cor_res_4 = __cor_gen_4.next(await __cor_val_4);
            } catch (__cor_err_4) {
                __cor_res_4 = __cor_gen_4.throw(__cor_err_4);
            }
        } else {
            __cor_res_4 = __cor_gen_4.next(await helper.wait());
        }
    }

    return __cor_res_4.value;
}
async function restore(delegate, helper, type) {
    const units = delegate.units();
    let charinfo = {};
    for (const r of units) {
        if (!r.isExist()) continue;
        if (r.type() != type) continue;
        const unit = r.unit();
        let value = unit.skill(Config.SKILL_TYPE.JINBING);
        if (value && unit.lv() < Model.UNIT_MAX_LEVEL) {
            delegate.notify(
                3,
                unit.name() +
                    ' 发动【' +
                    value.name +
                    '】，人物增加' +
                    value.v +
                    '点EXP',
            );
            setCharInfoBykey(charinfo, r, 'exp_add', value.v);
        }
        do {
            const b1 = r.hp_cur() < r.hp();
            const b2 = r.mp_cur() < r.mp();
            if (!(b1 || b2)) break;
            const pos = r.pos();
            const idx = delegate.getBattleTerrain(pos.x, pos.y);
            const rase2 = Model.instance().terrainResume(idx);
            if (b1) {
                let rate = 0;
                value = unit.skill(Config.SKILL_TYPE.ZIYU);
                if (value) {
                    delegate.notify(
                        3,
                        unit.name() +
                            ' 发动【' +
                            value.name +
                            '】，恢复' +
                            value.v +
                            '% HP',
                    );
                    rate += value.v;
                }
                if (0 != rase2.hp) {
                    rate += rase2.hp;
                    delegate.notify(
                        2,
                        unit.name() +
                            " 在'" +
                            Model.instance().getTerrainName(idx) +
                            "'地形上，恢复" +
                            rase2.hp +
                            '%HP',
                    );
                }
                if (rate) {
                    setCharInfoBykey(charinfo, r, 'hp', r.hp_cur());
                    r.addHpCur(Math.floor((r.hp() * rate) / 100));
                }
            }
            if (b2 && 0 != rase2.mp) {
                setCharInfoBykey(charinfo, r, 'mp', r.mp_cur());
                r.addMpCur(rase2.mp);
                delegate.notify(
                    2,
                    unit.name() +
                        " 在'" +
                        Model.instance().getTerrainName(idx) +
                        "'地形上，恢复" +
                        rase2.mp +
                        'MP',
                );
            }
        } while (false);
    }
    await _jiesuan(delegate, helper, charinfo);
    charinfo = {};
    let n = 0;
    for (const r of units) {
        if (!r.isExist()) continue;
        if (r.type() != type) continue;
        if (!r.isZhongDu()) continue;
        let rate = 0;
        let str;
        let v;
        if (delegate.weather() == BattleConfg.WEATHER.YIN) {
            str = '阴天';
            v = 15;
        } else {
            str = '非阴天';
            v = 10;
        }
        delegate.notify(
            2,
            r.unit().name() + '因为中毒，' + str + '减少' + v + '% HP',
        );
        rate -= v;
        setCharInfoBykey(charinfo, r, 'hp', r.hp_cur());
        r.addHpCur(Math.floor((r.hp() * rate) / 100));
        n++;
    }
    await _jiesuan(delegate, helper, charinfo);
    if (n > 0) {
        await unitDeath(delegate, helper);
    }
}
async function _setOper(delegate, helper, type) {
    const isMine1 = delegate.curCamp() <= Config.UNIT_TYPE.FRIEND;
    delegate.setCurCamp(type);
    delegate.run_script(function () {
        helper.next();
    });
    await helper.wait();
    const isMine2 = type <= Config.UNIT_TYPE.FRIEND;
    if (isMine1 != isMine2) {
        isMine2
            ? delegate.showRoundLayer(function () {
                  helper.next();
              })
            : delegate.showEnemyRound(function () {
                  helper.next();
              });
        await helper.wait();
    }
}
async function _stateProcess(delegate, helper, type) {
    var cs, units, units_8, units_8_1, c, isMine, cs_2, cs_2_1, c, states, lj, states_1, i, unit, ay, value7, value, v, cw, skills, key, sk, v, temp, min, max, v1_1, data, hitarea, isMine_1, targets, ps, hitarea_1, hitarea_1_1, p, t, target, dieBaoIdx, meff, meff2, harm, srcInfo, key, arys, arys_2, arys_2_1, ary, e_36_1, v1, ary, p1, targetInfo, ary_2, ary_2_1, p, x, y, r1, i, tjName, v2, _loop_6, state_4, us, v, us_1, us_1_1, unit_3, v, id, target, newPos, p1, p, list, v, isMine_2, MP, srcInfo, dscInfo, v1, arys, arys_3, arys_3_1, ary, e_37_1, data, temp, str, e_38_1;
    var e_39, _a, e_38, _b, e_40, _c, e_36, _d, e_41, _e, e_42, _f, e_37, _g;

    const __cor_gen_6 = __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                if (!(type == Config.UNIT_TYPE.MINE || type == Config.UNIT_TYPE.ENEMY)) return [3, 46];
                cs = [];
                units = delegate.units();
                try {
                    for (
                        units_8 = ((e_39 = void 0), __values(units)), units_8_1 = units_8.next();
                        !units_8_1.done;
                        units_8_1 = units_8.next()
                    ) {
                        c = units_8_1.value;
                        if (!c.isExist()) continue;
                        cs.push(c);
                    }
                } catch (e_39_1) {
                    e_39 = {
                        error: e_39_1,
                    };
                } finally {
                    try {
                        units_8_1 && !units_8_1.done && (_a = units_8.return) && _a.call(units_8);
                    } finally {
                        if (e_39) throw e_39.error;
                    }
                }
                if (cs.length < 1) return [3, 46];
                delegate.sortUnits(cs);
                delegate.g_charinfo = {};
                isMine = type == Config.UNIT_TYPE.MINE;
                _h.label = 1;
            case 1:
                _h.trys.push([1, 41, 42, 43]);
                ((cs_2 = ((e_38 = void 0), __values(cs))), (cs_2_1 = cs_2.next()));
                _h.label = 2;
            case 2:
                if (!!cs_2_1.done) return [3, 40];
                c = cs_2_1.value;
                if (!(c.type(true) == type)) return [3, 24];
                states = c.subStateRound();
                states.length > 0 && setCharInfoBykey(delegate.g_charinfo, c, 'states', states);
                lj = c.unit().skill(Config.SKILL_TYPE.LENGJING);
                if (lj)
                    do {
                        states_1 = [];
                        for (i = 0; i <= BattleConfg.BATTLE_UNIT_STATUS.MOV_STATUS; i++) {
                            if (c.status(i) != BattleConfg.UNIT_STATUS_LIFT.DOWN) continue;
                            states_1.push({
                                state: i,
                                remove: true,
                            });
                        }
                        if (states_1.length < 1) break;
                        setCharInfoBykey(delegate.g_charinfo, c, 'states', states_1);
                        delegate.notify(
                            2,
                            c.unit().name() +
                                ' 发动【' +
                                lj.name +
                                '】，恢复能力下降状态',
                        );
                    } while (false);
                unit = c.unit();
                ay = unit.skill(Config.SKILL_TYPE.ANYANG);
                if (ay && c.status(BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS) != BattleConfg.UNIT_STATUS_LIFT.UP) {
                    setCharInfoBykey(delegate.g_charinfo, c, 'state', {
                        state: BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                        lift: BattleConfg.UNIT_STATUS_LIFT.UP,
                    });
                    delegate.notify(
                        3,
                        unit.name() +
                            ' 发动【' +
                            ay.name +
                            '】，攻击状态上升',
                    );
                }
                if (c.mp_lose() > 0) {
                    value7 = unit.skill(Config.SKILL_TYPE.YUNCHOU);
                    if (value7) {
                        value = void 0;
                        do {
                            if (value7.hasOwnProperty('rate') && value7.rate) {
                                value = Math.floor((c.mp() * value7.v) / 100);
                                break;
                            }
                            value = value7.v;
                        } while (false);
                        setCharInfoBykey(delegate.g_charinfo, c, 'mp', c.mp_cur());
                        c.addMpCur(value);
                        delegate.notify(
                            3,
                            unit.name() +
                                ' 发动【' +
                                value7.name +
                                '】，恢复' +
                                value +
                                '点MP',
                        );
                    }
                    if (c.mp_lose() > 0) {
                        v = unit.skill(Config.SKILL_TYPE.MIJI);
                        if (v && c.mp_cur() < v.v) {
                            setCharInfoBykey(delegate.g_charinfo, c, 'mp', c.mp_cur());
                            c.addMpCur(v.v);
                            delegate.notify(
                                3,
                                unit.name() + ' 发动【' + v.name + '】，恢复' + v.v + 'MP',
                            );
                        }
                    }
                }
                cw = unit.skill(Config.SKILL_TYPE.CHENGWEN);
                if (cw) {
                    setCharInfoBykey(delegate.g_charinfo, c, 'state', {
                        state: BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                        lift: 2,
                    });
                    delegate.notify(
                        2,
                        unit.name() +
                            ' 发动【' +
                            cw.name +
                            '】，防御上升状态',
                    );
                }
                skills = c.unit().skills();
                for (key in skills) {
                    sk = skills[key];
                    switch (sk.i) {
                        case Config.SKILL_TYPE.CHOGNSU:
                        case Config.SKILL_TYPE.TCDK:
                        case Config.SKILL_TYPE.JIJIU:
                            delete sk.temp;
                            break;
                        case Config.SKILL_TYPE.HWYX:
                            v = sk.v;
                            if (v.hasOwnProperty('temp') && 1 == v.temp) {
                                delete sk.temp;
                                delegate.notify(
                                    2,
                                    c.unit().name() +
                                        ' 发动【' +
                                        sk.name +
                                        '】，自军回合开始强制切换为加强攻击状态',
                                );
                            }
                            break;
                        case Config.SKILL_TYPE.LRHY:
                            temp = 0;
                            sk.hasOwnProperty('temp') && (temp = sk.temp);
                            0 == temp ? (sk.temp = 1) : delete sk.temp;
                            delegate.notify(
                                2,
                                c.unit().name() +
                                    ' 发动【' +
                                    sk.name +
                                    '】，自军回合开始时强制切换为攻击伤害加成',
                            );
                            break;
                        case Config.SKILL_TYPE.JQFY:
                            min = sk.v0;
                            max = sk.v1;
                            sk.temp = Instance.range(sk.temp, min, max);
                            delegate.notify(
                                2,
                                c.unit().name() +
                                    ' 发动【' +
                                    sk.name +
                                    '】，金钱修正为' +
                                    sk.temp,
                            );
                            break;
                        case Config.SKILL_TYPE.HHGJ:
                            if (!sk.hasOwnProperty('temp')) break;
                            v1_1 = sk.v1;
                            if (v1_1 > 1 && delegate.round() % v1_1 != 0) break;
                            delegate.notify(2, c.unit().name() + ' 【' + sk.name + '】已重置');
                            delete sk.temp;
                    }
                }
                data = c.unit().skill(Config.SKILL_TYPE.SHIHUN);
                if (!data) return [3, 12];
                _h.label = 3;
            case 3:
                if (c.mp_cur() > 0) return [3, 12];
                hitarea = Model.instance().hitareaPoints(Config.ATTACK_RANGE.BU_BING);
                isMine_1 = c.isMine();
                targets = [];
                ps = c.pos();
                try {
                    for (
                        hitarea_1 = ((e_40 = void 0), __values(hitarea)), hitarea_1_1 = hitarea_1.next();
                        !hitarea_1_1.done;
                        hitarea_1_1 = hitarea_1.next()
                    ) {
                        p = hitarea_1_1.value;
                        t = delegate.searchUnitByPos(ps.x + p[0], ps.y + p[1], 0);
                        if (!t) continue;
                        if (t.isMine() == isMine_1) continue;
                        if (t.mp_cur() < 1) continue;
                        targets.push(t);
                    }
                } catch (e_40_1) {
                    e_40 = {
                        error: e_40_1,
                    };
                } finally {
                    try {
                        hitarea_1_1 && !hitarea_1_1.done && (_c = hitarea_1.return) && _c.call(hitarea_1);
                    } finally {
                        if (e_40) throw e_40.error;
                    }
                }
                if (targets.length < 1) return [3, 12];
                targets.sort(function (a, b) {
                    return b.mp_cur() - a.mp_cur();
                });
                target = targets[0];
                dieBaoIdx = Model.instance().magicConfig('die_bao');
                meff = Model.instance().magicData(dieBaoIdx, Config.MAGIC_ATTR_NAME.MEFF);
                meff2 = Model.instance().magicData(dieBaoIdx, Config.MAGIC_ATTR_NAME.MEFF2);
                setCharInfoBykey(delegate.g_charinfo, target, 'meff', meff);
                harm = Math.min(c.mp(), target.mp_cur());
                srcInfo = {};
                setCharInfoBykey(srcInfo, c, 'meff', meff2);
                setCharInfoBykey(srcInfo, c, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                key = 'mp_add';
                setCharInfoBykey(delegate.g_charinfo, target, key, -harm);
                setCharInfoBykey(srcInfo, c, key, harm);
                delegate.notify(
                    2,
                    c.unit().name() +
                        ' 发动【' +
                        data.name +
                        '】，吸收了身边 ' +
                        target.unit().name(false) +
                        ' MP(' +
                        harm +
                        ')',
                );
                arys = [delegate.g_charinfo, srcInfo];
                _h.label = 4;
            case 4:
                _h.trys.push([4, 9, 10, 11]);
                ((arys_2 = ((e_36 = void 0), __values(arys))), (arys_2_1 = arys_2.next()));
                _h.label = 5;
            case 5:
                if (!!arys_2_1.done) return [3, 8];
                ary = arys_2_1.value;
                return [
                    4,
                    playMeff(delegate, helper, ary, function (info) {
                        if (info.hasOwnProperty('mp_add')) {
                            var target_1 = info.c;
                            setCharInfoBykey(delegate.g_charinfo, target_1, 'mp', target_1.mp_cur());
                            target_1.addMpCur(info.mp_add);
                        }
                    }),
                ];
            case 6:
                _h.sent();
                _h.label = 7;
            case 7:
                arys_2_1 = arys_2.next();
                return [3, 5];
            case 8:
                return [3, 11];
            case 9:
                e_36_1 = _h.sent();
                e_36 = {
                    error: e_36_1,
                };
                return [3, 11];
            case 10:
                try {
                    arys_2_1 && !arys_2_1.done && (_d = arys_2.return) && _d.call(arys_2);
                } finally {
                    if (e_36) throw e_36.error;
                }
                return [7];
            case 11:
                false;
                _h.label = 12;
            case 12:
                v1 = c.unit().skill(Config.SKILL_TYPE.JUEXING);
                if (!v1) return [3, 19];
                _h.label = 13;
            case 13:
                ary = Model.instance().hitareaPoints(v1.hitarea);
                p1 = c.pos();
                targetInfo = {};
                try {
                    for (
                        ary_2 = ((e_41 = void 0), __values(ary)), ary_2_1 = ary_2.next();
                        !ary_2_1.done;
                        ary_2_1 = ary_2.next()
                    ) {
                        p = ary_2_1.value;
                        x = p[0] + p1.x;
                        y = p[1] + p1.y;
                        r1 = delegate.searchUnitByPos(x, y, 1);
                        if (!r1) continue;
                        if (r1.isMine() != isMine) continue;
                        for (
                            i = BattleConfg.BATTLE_UNIT_STATUS.ZD_STATUS;
                            i <= BattleConfg.BATTLE_UNIT_STATUS.HL_STATUS;
                            i++
                        )
                            r1.status(i) != BattleConfg.UNIT_STATUS_LIFT.NORMAL &&
                                setCharInfoBykey(targetInfo, r1, 'state', {
                                    state: i,
                                    remove: true,
                                });
                    }
                } catch (e_41_1) {
                    e_41 = {
                        error: e_41_1,
                    };
                } finally {
                    try {
                        ary_2_1 && !ary_2_1.done && (_e = ary_2.return) && _e.call(ary_2);
                    } finally {
                        if (e_41) throw e_41.error;
                    }
                }
                if (!targetInfo.hasOwnProperty('index')) return [3, 19];
                tjName = v1.name;
                delegate.notify(
                    2,
                    c.unit().name() +
                        ' 发动【' +
                        tjName +
                        '】，恢复了周围人的异常状态',
                );
                delegate.centerUnit(c, 1);
                delegate.scheduleOnce(function () {
                    helper.next();
                }, 0.3);
                return [4];
            case 14:
                _h.sent();
                delegate.playSoundEffect(Config.SOUND_INDEX.HUIFU);
                delegate.info2(tjName, function () {
                    helper.next();
                });
                return [4];
            case 15:
                _h.sent();
                c.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_YI_QUAN_FANGYU, {
                    func: function () {
                        helper.next();
                    },
                });
                return [4];
            case 16:
                _h.sent();
                return [4, _jiesuan(delegate, helper, targetInfo)];
            case 17:
                _h.sent();
                c.defaultAction();
                _h.label = 18;
            case 18:
                false;
                _h.label = 19;
            case 19:
                v2 = c.unit().skill(Config.SKILL_TYPE.QUNLIAO);
                if (!v2) return [3, 23];
                _loop_6 = async function() {
                    var targetInfo, resume_hp, ary, p1, ary_3, ary_3_1, p, x, y, r1, tjName;
                    var e_43, _a;

                    const __cor_gen_7 = __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                targetInfo = {};
                                resume_hp = Model.instance().meff('resume_hp');
                                ary = Model.instance().hitareaPoints(v2.hitarea);
                                p1 = c.pos();
                                try {
                                    for (
                                        ary_3 = ((e_43 = void 0), __values(ary)), ary_3_1 = ary_3.next();
                                        !ary_3_1.done;
                                        ary_3_1 = ary_3.next()
                                    ) {
                                        p = ary_3_1.value;
                                        x = p[0] + p1.x;
                                        y = p[1] + p1.y;
                                        r1 = delegate.searchUnitByPos(x, y, 1);
                                        if (!r1) continue;
                                        if (r1.isMine() != isMine) continue;
                                        if (r1.hp_cur() >= r1.hp()) continue;
                                        setCharInfoBykey(targetInfo, r1, 'hp_add', Math.floor((r1.hp() * v2.v) / 100));
                                        setCharInfoBykey(targetInfo, r1, 'meff', resume_hp);
                                        setCharInfoBykey(
                                            targetInfo,
                                            r1,
                                            'anime',
                                            BattleConfg.BATTLE_ACTION.JU_QI_WU_QI,
                                        );
                                    }
                                } catch (e_43_1) {
                                    e_43 = {
                                        error: e_43_1,
                                    };
                                } finally {
                                    try {
                                        ary_3_1 && !ary_3_1.done && (_a = ary_3.return) && _a.call(ary_3);
                                    } finally {
                                        if (e_43) throw e_43.error;
                                    }
                                }
                                if (!targetInfo.hasOwnProperty('index')) return [2, 'break'];
                                tjName = v2.name;
                                delegate.notify(
                                    2,
                                    c.unit().name() +
                                        ' 发动【' +
                                        tjName +
                                        '】，恢复了周围人' +
                                        v2.v +
                                        '%HP',
                                );
                                delegate.centerUnit(c, 1);
                                delegate.scheduleOnce(function () {
                                    helper.next();
                                }, 0.3);
                                return [4];
                            case 1:
                                _b.sent();
                                delegate.playSoundEffect(Config.SOUND_INDEX.HUIFU);
                                delegate.info2(tjName, function () {
                                    helper.next();
                                });
                                return [4];
                            case 2:
                                _b.sent();
                                c.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_YI_QUAN_FANGYU, {
                                    func: function () {
                                        helper.next();
                                    },
                                });
                                return [4];
                            case 3:
                                _b.sent();
                                return [
                                    4,
                                    playMeff(delegate, helper, targetInfo, function (info) {
                                        var target = info.c;
                                        if (info.hasOwnProperty('hp_add')) {
                                            setCharInfoBykey(targetInfo, target, 'hp', target.hp_cur());
                                            target.addHpCur(info.hp_add);
                                        }
                                    }),
                                ];
                            case 4:
                                _b.sent();
                                return [4, _jiesuan(delegate, helper, targetInfo)];
                            case 5:
                                _b.sent();
                                c.defaultAction();
                                return [2];
                        }
                    });

                    let __cor_res_7 = __cor_gen_7.next();

                    while (!__cor_res_7.done) {
                        const __cor_val_7 = __cor_res_7.value;

                        if (__cor_val_7 && typeof __cor_val_7.then === 'function') {
                            try {
                                __cor_res_7 = __cor_gen_7.next(await __cor_val_7);
                            } catch (__cor_err_7) {
                                __cor_res_7 = __cor_gen_7.throw(__cor_err_7);
                            }
                        } else {
                            __cor_res_7 = __cor_gen_7.next(await helper.wait());
                        }
                    }

                    return __cor_res_7.value;
                };
                _h.label = 20;
            case 20:
                return [4, _loop_6()];
            case 21:
                state_4 = _h.sent();
                if ('break' === state_4) return [3, 23];
                _h.label = 22;
            case 22:
                false;
                _h.label = 23;
            case 23:
                v2 = c.unit().skill(Config.SKILL_TYPE.QIANZHI);
                if (v2) {
                    us = delegate.filterHitAreaUnit(c, v2.hitarea, 2);
                    v = v2.v;
                    try {
                        for (
                            us_1 = ((e_42 = void 0), __values(us)), us_1_1 = us_1.next();
                            !us_1_1.done;
                            us_1_1 = us_1.next()
                        ) {
                            unit_3 = us_1_1.value;
                            if (unit_3.unit().isFamous()) continue;
                            if (!unit_3.isExist() || unit_3.isAction()) continue;
                            setCharInfoBykey(delegate.g_charinfo, unit_3, 'states', [
                                {
                                    state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                                },
                            ]);
                            delegate.notify(
                                2,
                                c.unit().name() +
                                    ' 发动【' +
                                    v2.name +
                                    '】，牵制了' +
                                    unit_3.unit().name(),
                            );
                            v--;
                            if (v < 1) break;
                        }
                    } catch (e_42_1) {
                        e_42 = {
                            error: e_42_1,
                        };
                    } finally {
                        try {
                            us_1_1 && !us_1_1.done && (_f = us_1.return) && _f.call(us_1);
                        } finally {
                            if (e_42) throw e_42.error;
                        }
                    }
                }
                return [3, 28];
            case 24:
                v = c.unit().skill(Config.SKILL_TYPE.HUZHU);
                if (!v) return [3, 28];
                id = v.unit;
                target = delegate.unit(id);
                if (!target || !target.isExist()) return [3, 28];
                newPos = target.pos();
                p1 = c.pos();
                if (Math.abs(newPos.x - p1.x) + Math.abs(newPos.y - p1.y) <= 1) return [3, 28];
                p = delegate.findEmptyPos(c, newPos);
                list = delegate.AStar(c, p.x, p.y, 1);
                if (!list) return [3, 28];
                c.move2(list, function () {
                    helper.next();
                });
                delegate.notify(
                    3,
                    c.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，移动到' +
                        target.unit().name() +
                        '身边',
                );
                return [4];
            case 25:
                _h.sent();
                delegate.run_script(function () {
                    helper.next();
                });
                return [4];
            case 26:
                _h.sent();
                _h.label = 27;
            case 27:
                false;
                _h.label = 28;
            case 28:
                v = c.unit().skill(Config.SKILL_TYPE.YI_ZHONG);
                if (!v) return [3, 38];
                isMine_2 = delegate.curCamp() < Config.UNIT_TYPE.ENEMY;
                if (c.isMine() == isMine_2) return [3, 38];
                if (c.mp_cur() > 0) return [3, 38];
                MP = c.mp();
                if (c.hp_cur() <= MP) return [3, 38];
                v.hasOwnProperty('temp') || (v.temp = 0);
                if (v.temp >= v.v0) return [3, 38];
                v.temp++;
                return [
                    4,
                    _playAnime_and_say(
                        delegate,
                        helper,
                        c,
                        BattleConfg.BATTLE_ACTION.GONG_JI_YU_BEI,
                        void 0,
                        v.name,
                        v.txt,
                    ),
                ];
            case 29:
                _h.sent();
                srcInfo = {};
                dscInfo = {};
                v1 = v.v1;
                setCharInfoBykey(dscInfo, c, 'meff', Model.instance().meff('harm_hp'));
                setCharInfoBykey(dscInfo, c, 'hp_add', -MP);
                setCharInfoBykey(srcInfo, c, 'meff', Model.instance().meff('resume_mp'));
                setCharInfoBykey(srcInfo, c, 'mp_add', v1);
                setCharInfoBykey(srcInfo, c, 'anime', BattleConfg.BATTLE_ACTION.JU_QI_WU_QI);
                delegate.notify(
                    3,
                    c.unit().name() +
                        ' 发动【' +
                        v.name +
                        '】，损失MP上限数量的HP然后使MP回复' +
                        v1 +
                        '(已经回复' +
                        v.temp +
                        '次)',
                );
                arys = [dscInfo, srcInfo];
                _h.label = 30;
            case 30:
                _h.trys.push([30, 35, 36, 37]);
                ((arys_3 = ((e_37 = void 0), __values(arys))), (arys_3_1 = arys_3.next()));
                _h.label = 31;
            case 31:
                if (!!arys_3_1.done) return [3, 34];
                ary = arys_3_1.value;
                return [
                    4,
                    playMeff(delegate, helper, ary, function (info) {
                        var target = info.c;
                        if (info.hasOwnProperty('hp_add')) {
                            setCharInfoBykey(delegate.g_charinfo, target, 'hp', target.hp_cur());
                            target.addHpCur(info.hp_add);
                        }
                        if (info.hasOwnProperty('mp_add')) {
                            setCharInfoBykey(delegate.g_charinfo, target, 'mp', target.mp_cur());
                            target.addMpCur(info.mp_add);
                        }
                    }),
                ];
            case 32:
                _h.sent();
                _h.label = 33;
            case 33:
                arys_3_1 = arys_3.next();
                return [3, 31];
            case 34:
                return [3, 37];
            case 35:
                e_37_1 = _h.sent();
                e_37 = {
                    error: e_37_1,
                };
                return [3, 37];
            case 36:
                try {
                    arys_3_1 && !arys_3_1.done && (_g = arys_3.return) && _g.call(arys_3);
                } finally {
                    if (e_37) throw e_37.error;
                }
                return [7];
            case 37:
                false;
                _h.label = 38;
            case 38:
                do {
                    data = c.unit().skill(Config.SKILL_TYPE.GKLH);
                    if (!data) break;
                    temp = 0;
                    data.hasOwnProperty('temp') && (temp = data.temp);
                    str = void 0;
                    if (type == c.type(true)) {
                        if (0 != temp) break;
                        data.temp = 1;
                        setCharInfoBykey(delegate.g_charinfo, c, 'states', [
                            {
                                state: BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                                lift: 1,
                            },
                            {
                                state: BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                                lift: 2,
                            },
                        ]);
                        str = '增加攻击力、恢复防御力';
                    } else {
                        if (1 != temp) break;
                        delete data.temp;
                        setCharInfoBykey(delegate.g_charinfo, c, 'states', [
                            {
                                state: BattleConfg.BATTLE_UNIT_STATUS.ATT_STATUS,
                                lift: 1,
                            },
                            {
                                state: BattleConfg.BATTLE_UNIT_STATUS.DEF_STATUS,
                                lift: 2,
                            },
                        ]);
                        str = '增加防御力、恢复攻击力';
                    }
                    delegate.notify(2, c.unit().name() + ' 发动【' + data.name + '】，' + str);
                } while (false);
                _h.label = 39;
            case 39:
                cs_2_1 = cs_2.next();
                return [3, 2];
            case 40:
                return [3, 43];
            case 41:
                e_38_1 = _h.sent();
                e_38 = {
                    error: e_38_1,
                };
                return [3, 43];
            case 42:
                try {
                    cs_2_1 && !cs_2_1.done && (_b = cs_2.return) && _b.call(cs_2);
                } finally {
                    if (e_38) throw e_38.error;
                }
                return [7];
            case 43:
                return [4, _jiesuan(delegate, helper, delegate.g_charinfo)];
            case 44:
                _h.sent();
                _h.label = 45;
            case 45:
                false;
                _h.label = 46;
            case 46:
                return [2];
        }
    });

    let __cor_res_6 = __cor_gen_6.next();

    while (!__cor_res_6.done) {
        const __cor_val_6 = __cor_res_6.value;

        if (__cor_val_6 && typeof __cor_val_6.then === 'function') {
            try {
                __cor_res_6 = __cor_gen_6.next(await __cor_val_6);
            } catch (__cor_err_6) {
                __cor_res_6 = __cor_gen_6.throw(__cor_err_6);
            }
        } else {
            __cor_res_6 = __cor_gen_6.next(await helper.wait());
        }
    }

    return __cor_res_6.value;
}
async function _endProcess(delegate, helper) {
    const loop = function () {
        if (delegate.isLose()) {
            delegate.replaceScene(Config.STAGE.LOSE);
            return 'break';
        }
        if (delegate.isTrain()) {
            delegate.replaceScene(Config.STAGE.HALL_SCENE, {
                isTrain: true,
            });
            return 'break';
        }
        const func = function () {
            Model.instance().nextStage();
            delegate.replaceScene(Config.STAGE.HALL_SCENE);
        };
        delegate.addLayer(Instance.LAYER.MsgBox, {
            txt: '是否保存游戏?',
            fn: function (val) {
                0 == val
                    ? delegate.addLayer(Instance.LAYER.SaveLayer, {
                          tip: false,
                          func: func,
                      })
                    : func();
            },
        });
    };
    do {
        const state = loop();
        if ('break' === state) break;
    } while (false);
}
async function _ai2(delegate, helper, type1) {
    let running = true;
    while (running) {
        if (!delegate.hasNotActionAIUnit(type1)) break;
        const characters = delegate.s_AISortUnit(type1);
        while (running) {
            let unit = null;
            for (const c of characters) {
                if (!c.isExist()) continue;
                if (c.isAction()) continue;
                unit = c;
                break;
            }
            if (!unit) break;
            delegate.g_charinfo = {};
            setCharInfoBykey(delegate.g_charinfo, unit, 'state', {
                state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
            });
            delegate.setCurUnit2(unit);
            let operFlag = 0;
            if (!unit.isHunLuan()) {
                const data1 = delegate._process(unit);
                const data2 = delegate.s_AISelectMovePoint(data1);
                const pos = unit.pos();
                const cfgj = unit.unit().skill(Config.SKILL_TYPE.CFGJ);
                cfgj && cfgj.hasOwnProperty('temp') && delete cfgj.temp;
                const haveInfo = data2.hasOwnProperty('info');
                if (haveInfo || data2.x != pos.x || data2.y != pos.y) {
                    delegate.scheduleOnce(function () {
                        helper.next();
                    }, 0.3);
                    await helper.wait();
                    delegate.centerUnit(unit);
                    delegate.showNodes(data1.tileds, false);
                    if (!(data2.x == pos.x && data2.y == pos.y)) {
                        const move_len = delegate.unitMove(unit, cc.v2(data2.x, data2.y), data1.psAry, function () {
                            helper.next();
                        });
                        await helper.wait();
                        cfgj && (cfgj.temp = move_len);
                        operFlag |= 1;
                    }
                    if (haveInfo) {
                        const info = data2.info;
                        if (info.t === 'attack') {
                            const data_attack = delegate.showAttackRange(unit);
                            delegate.showNodes(data_attack.tileds, true);
                            const target0 = delegate.unit(info.id);
                            delegate.s_AISelAttackTarget(target0.pos(), function (c) {
                                helper.next(c);
                            });
                            const target = await helper.wait();
                            delegate.hideUnitAttackInfo(data_attack.targets);
                            delegate.destoryNodes(data_attack.tileds);
                            if (target.isInAttackRange(unit) && delegate.checkCanSiege(unit, target)) {
                                operFlag |= 4;
                                await _attack_2(delegate, helper, unit, target);
                            } else {
                                operFlag |= 2;
                                await _attack_3(delegate, helper, unit, target);
                            }
                        } else if (info.t === 'magic') {
                            const magicIdx = info.magic;
                            const data7 = delegate.showMagickRange(unit, magicIdx);
                            delegate.scheduleOnce(function () {
                                helper.next();
                            });
                            await helper.wait();
                            delegate.hideUnitAttackInfo(data7.targets);
                            delegate.destoryNodes(data7.tileds);
                            const target = delegate.unit(info.id);
                            await _magic(delegate, helper, unit, magicIdx, target);
                        }
                    }
                    delegate.destoryNodes(data1.tileds);
                }
            }
            await _jiesuan(delegate, helper, delegate.g_charinfo);
            await _chongsu(delegate, helper, delegate.g_charinfo);
            await unitDeath(delegate, helper);
            if (delegate.isEnd()) running = false;
            else if (unit.isExist() && !unit.isMaBi() && !unit.isHunLuan()) {
                let val = unit.unit().skill(Config.SKILL_TYPE.YUHUI);
                do {
                    if (val) break;
                    if (1 & operFlag) break;
                    if (0 == (6 & operFlag)) break;
                    val = unit.unit().skill(Config.SKILL_TYPE.POZHENG);
                } while (false);
                if (val) {
                    delegate.notify(
                        3,
                        unit.unit().name() +
                            ' 发动【' +
                            val.name +
                            '】，行动完可再次移动',
                    );
                    const data = delegate._process(unit);
                    delegate.scheduleOnce(function () {
                        helper.next();
                    }, 0.3);
                    await helper.wait();
                    delegate.destoryNodes(data.tileds);
                    const newPos = delegate._ai(
                        unit,
                        data.psAry,
                        {
                            ai: unit.AI(),
                            ids: [unit.targetId()],
                            x: unit.targetXPos(),
                            y: unit.targetYPos(),
                        },
                        1,
                    );
                    if (newPos) {
                        const pos2 = unit.pos();
                        if (!(newPos.x == pos2.x && newPos.y == pos2.y)) {
                            delegate.unitMove(unit, cc.v2(newPos.x, newPos.y), data.psAry, function () {
                                helper.next();
                            });
                            await helper.wait();
                            delegate.run_script(function () {
                                helper.next();
                            });
                            await helper.wait();
                        }
                    }
                }
            }
        }
    }
}
async function jiesuan(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    const datas = data.datas;
    await _jiesuan(delegate, helper, datas);
    data.func && delegate.scheduleOnce(data.func, 0.1);
}
export { jiesuan };
async function ctrlUnitHide(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    const units = data.units;
    const flag = data.flag;
    helper = data.helper;
    await unitHide(delegate, helper, units, flag);
    const func = data.func;
    func && func();
}
export { ctrlUnitHide };
async function selectTarget(delegate, helper, targets) {
    let target;
    while (true) {
        delegate.waitCommand(helper);
        const cmd = await helper.wait();
        if (cmd.cmd == BattleConfg.CTRL_TYPE.SEL_UNIT) {
            const unit = cmd.unit;
            for (const target2 of targets) {
                if (target2 == unit) {
                    target = target2;
                    break;
                }
            }
            if (target) break;
        }
        if (cmd.cmd == BattleConfg.CTRL_TYPE.SEL_POINT) break;
    }
    return target;
}
async function ctrl_changeArm(helper) {
    const data = await helper.wait();
    const delegate = data.delegate;
    helper = data.helper;
    const avatar = data.avatar;
    const target = data.target;
    target.setAction2(BattleConfg.BATTLE_ACTION.ZHUAN_QUAN_JU_DAO, {
        loop: false,
        func: function () {
            helper.next();
        },
    });
    await helper.wait();
    delegate.playSoundEffect(Config.SOUND_INDEX.unit_UPGRADE);
    target.setAction2(BattleConfg.BATTLE_ACTION.JUDAO_HL_IN, {
        loop: false,
        func: function () {
            helper.next();
        },
    });
    await helper.wait();
    delegate._loadUnitRes(avatar, function (res) {
        target.changeAvatar(avatar, res);
        helper.next();
    });
    await helper.wait();
    target.setAction2(BattleConfg.BATTLE_ACTION.JUDAO_HL_OUT, {
        loop: false,
        func: function () {
            helper.next();
        },
    });
    await helper.wait();
    target.defaultAction();
    data.func();
}
export { ctrl_changeArm };
async function _chongsu(delegate, helper, charinfo) {
    const index = charinfo.index;
    if (index) {
        const char_info = {};
        for (const idx of index) {
            const key = String(idx);
            if (!charinfo.hasOwnProperty(key)) continue;
            const data = charinfo[key];
            if (!data.hasOwnProperty('c')) continue;
            const unit = data.c;
            if (!unit.isExist()) continue;
            if (!unit.isAction()) continue;
            const chongsu = unit.unit().skill(Config.SKILL_TYPE.CHOGNSU);
            if (!chongsu) continue;
            if (chongsu.hasOwnProperty('temp')) continue;
            delegate.notify(
                3,
                unit.unit().name() +
                    ' 发动【' +
                    chongsu.name +
                    '】，可以再次行动',
            );
            chongsu.temp = 1;
            setCharInfoBykey(char_info, unit, 'state', {
                state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                meff1: true,
                remove: true,
            });
        }
        if (char_info.hasOwnProperty('index')) {
            await _jiesuan(delegate, helper, char_info);
        }
    }
}
async function __attack(delegate, helper, unit) {
    let ret = false;
    delegate.cursorVisible(true);
    const data_attack = delegate.showAttackRange(unit);
    delegate.showNodes(data_attack.tileds, true);
    const target = await selectTarget(delegate, helper, data_attack.targets);
    delegate.cursorVisible(false);
    delegate.hideUnitAttackInfo(data_attack.targets);
    delegate.destoryNodes(data_attack.tileds);
    if (target) {
        await _attack_3(delegate, helper, unit, target);
        ret = true;
    }
    return ret;
}
async function ctrl_mine(helper) {
    var data, running, delegate, isLoad, ctypes, ctypes_1, ctypes_1_1, type1, _loop_8, state_6, cs, units, isMine, units_9, units_9_1, c, charinfo, cs_3, cs_3_1, c, e_47_1, weather, beginWeather, round, newWeather;
    var e_47, _a, e_48, _b, e_49, _c;

    const __cor_gen_8 = __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                running = true;
                return [4];
            case 1:
                data = _d.sent();
                delegate = data.delegate;
                helper = data.helper;
                isLoad = data.isLoad;
                _d.label = 2;
            case 2:
                if (!running) return [3, 30];
                ctypes = [Config.UNIT_TYPE.MINE, Config.UNIT_TYPE.FRIEND, Config.UNIT_TYPE.ENEMY, Config.UNIT_TYPE.AID];
                _d.label = 3;
            case 3:
                _d.trys.push([3, 23, 24, 25]);
                ((ctypes_1 = ((e_47 = void 0), __values(ctypes))), (ctypes_1_1 = ctypes_1.next()));
                _d.label = 4;
            case 4:
                if (!!ctypes_1_1.done) return [3, 22];
                type1 = ctypes_1_1.value;
                if (!!isLoad) return [3, 7];
                return [4, _setOper(delegate, helper, type1)];
            case 5:
                _d.sent();
                return [4, _stateProcess(delegate, helper, type1)];
            case 6:
                _d.sent();
                return [3, 8];
            case 7:
                isLoad = false;
                _d.label = 8;
            case 8:
                if (!delegate.nextNotOperUnit(type1)) return [3, 12];
                delegate.centerUnit(delegate.getFirstLiveUnit(type1));
                _loop_8 = async function() {
                    var end_round, _a, cmd, p, err, operFlag, _loop_9, state_7, unit, val, pos, newPos, data1, pos_1, ret;

                    const __cor_gen_9 = __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                delegate.cursorVisible(true);
                                delegate.setMenuVisible(true);
                                end_round = false;
                                _b.label = 1;
                            case 1:
                                false;
                                delegate.waitCommand(helper);
                                _a = delegate;
                                return [4];
                            case 2:
                                _a.g_data = _b.sent();
                                cmd = delegate.g_data.cmd;
                                if (cmd == BattleConfg.CTRL_TYPE.SEL_UNIT) return [3, 3];
                                if (cmd == BattleConfg.CTRL_TYPE.SEL_POINT) {
                                    p = delegate.g_data.pos;
                                    delegate.addTerrainLayer(p.x, p.y);
                                    return [3, 1];
                                }
                                if (cmd == BattleConfg.CTRL_TYPE.END_ROUND) {
                                    end_round = true;
                                    return [3, 3];
                                }
                                return [3, 1];
                            case 3:
                                delegate.setMenuVisible(false);
                                delegate.cursorVisible(false);
                                if (end_round) return [2, 'break'];
                                delegate.g_data = delegate._process(delegate.g_data.unit);
                                if (!delegate.g_data) return [2, 'break'];
                                err = 0;
                                _b.label = 4;
                            case 4:
                                false;
                                operFlag = 0;
                                _loop_9 = async function() {
                                    var unit_4, newPos, data1, pos_2, unit2, info_1, info, pos, dir, cfgj, move_len, _loop_10, state_8;

                                    const __cor_gen_10 = __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0:
                                                unit_4 = delegate.g_data.unit;
                                                _a.label = 1;
                                            case 1:
                                                false;
                                                delegate.cursorVisible(true);
                                                delegate.showNodes(delegate.g_data.tileds, true);
                                                newPos = void 0;
                                                data1 = void 0;
                                                _a.label = 2;
                                            case 2:
                                                false;
                                                delegate.waitCommand(helper);
                                                return [4];
                                            case 3:
                                                data1 = _a.sent();
                                                if (data1.cmd == BattleConfg.CTRL_TYPE.SEL_POINT) {
                                                    delegate.removeLayer(Battle.LAYER.BattleUnitInfoLayer);
                                                    pos_2 = data1.pos;
                                                    if (
                                                        delegate.g_data.psHash.hasOwnProperty(pos_2.x + '_' + pos_2.y)
                                                    ) {
                                                        newPos = pos_2;
                                                        return [3, 4];
                                                    }
                                                    err = 1;
                                                    return [3, 4];
                                                }
                                                if (data1.cmd == BattleConfg.CTRL_TYPE.SEL_UNIT) {
                                                    unit2 = data1.unit;
                                                    if (unit_4 == unit2) {
                                                        delegate.removeLayer(Battle.LAYER.BattleUnitInfoLayer);
                                                        newPos = unit_4.pos();
                                                    } else {
                                                        delegate.destoryNodes(delegate.g_data.tileds);
                                                        delegate.showUnitInfo(unit2);
                                                        delegate.g_data = delegate._process(unit2);
                                                        err = 3;
                                                    }
                                                    return [3, 4];
                                                }
                                                return [3, 2];
                                            case 4:
                                                delegate.cursorVisible(false);
                                                if (err) {
                                                    if (4 == err) {
                                                        err = 0;
                                                        return [3, 1];
                                                    }
                                                    return [3, 14];
                                                }
                                                if (!!unit_4.control()) return [3, 6];
                                                info_1 = void 0;
                                                switch (unit_4.type()) {
                                                    case Config.UNIT_TYPE.FRIEND:
                                                        info_1 = '这是友军部队。';
                                                        break;
                                                    case Config.UNIT_TYPE.MINE:
                                                        info_1 =
                                                            '请修改为手动控制。';
                                                        break;
                                                    default:
                                                        info_1 = '这是敌军部队。';
                                                }
                                                delegate.info2(info_1, function () {
                                                    helper.next();
                                                });
                                                return [4];
                                            case 5:
                                                _a.sent();
                                                return [3, 1];
                                            case 6:
                                                info = void 0;
                                                unit_4.isAction()
                                                    ? (info = '已行动完毕')
                                                    : unit_4.isHunLuan()
                                                      ? (info = '正处于混乱状态。')
                                                      : unit_4.isMiShi() &&
                                                        (info = '正处于迷失状态。');
                                                if (!info) return [3, 8];
                                                delegate.info2(info, function () {
                                                    helper.next();
                                                });
                                                return [4];
                                            case 7:
                                                _a.sent();
                                                return [3, 1];
                                            case 8:
                                                delegate.showNodes(delegate.g_data.tileds, false);
                                                pos = unit_4.pos();
                                                dir = unit_4.dir();
                                                cfgj = unit_4.unit().skill(Config.SKILL_TYPE.CFGJ);
                                                cfgj && cfgj.hasOwnProperty('temp') && delete cfgj.temp;
                                                if (!!(newPos.x == pos.x && newPos.y == pos.y)) return [3, 10];
                                                move_len = delegate.unitMove(
                                                    unit_4,
                                                    newPos,
                                                    delegate.g_data.psAry,
                                                    function () {
                                                        helper.next();
                                                    },
                                                );
                                                return [4];
                                            case 9:
                                                _a.sent();
                                                cfgj && (cfgj.temp = move_len);
                                                operFlag |= 1;
                                                _a.label = 10;
                                            case 10:
                                                _loop_10 = async function() {
                                                    var tileds, cmd, _a, ret, magicIdx, magic_type, ret_2, ret, weather_name, data_4, weathers, weather_1, k, rate, weathers_1, weathers_1_1, weather_2, target, isAllScreen, data7, c7, _loop_11, state_9, sel_1, data_5, target, item1, ret, item2, ret, node1, node2, item3, category, data_attack, target;
                                                    var e_50, _b;

                                                    const __cor_gen_11 = __generator(this, function (_c) {
                                                        switch (_c.label) {
                                                            case 0:
                                                                tileds = [];
                                                                delegate._ref_hit_area(unit_4, tileds);
                                                                delegate.sel_command(unit_4, function (cmd) {
                                                                    helper.next(cmd);
                                                                });
                                                                return [4];
                                                            case 1:
                                                                cmd = _c.sent();
                                                                delegate.destoryNodes(tileds);
                                                                if (!(cmd >= 0 && cmd <= 5)) return [3, 50];
                                                                delegate.g_charinfo = {};
                                                                setCharInfoBykey(delegate.g_charinfo, unit_4, 'state', {
                                                                    state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                                                                });
                                                                delegate.setCurUnit2(unit_4);
                                                                _a = cmd;
                                                                switch (_a) {
                                                                    case 0:
                                                                        return [3, 2];
                                                                    case 1:
                                                                        return [3, 4];
                                                                    case 2:
                                                                        return [3, 21];
                                                                    case 3:
                                                                        return [3, 25];
                                                                    case 4:
                                                                        return [3, 43];
                                                                }
                                                                return [3, 46];
                                                            case 2:
                                                                return [
                                                                    4,
                                                                    __attack(delegate, helper, unit_4),
                                                                ];
                                                            case 3:
                                                                ret = _c.sent();
                                                                if (!ret) return [2, 'continue'];
                                                                operFlag |= 2;
                                                                return [3, 46];
                                                            case 4:
                                                                false;
                                                                delegate.showMagickLayer(unit_4, function (idx) {
                                                                    helper.next(idx);
                                                                });
                                                                return [4];
                                                            case 5:
                                                                magicIdx = _c.sent();
                                                                if (-1 == magicIdx) {
                                                                    err = 5;
                                                                    return [3, 20];
                                                                }
                                                                magic_type = Model.instance().magicData(
                                                                    magicIdx,
                                                                    Config.MAGIC_ATTR_NAME.TYPE,
                                                                );
                                                                if (!(magic_type == Config.MAGIC_TYPE.LIANJI))
                                                                    return [3, 9];
                                                                delegate.playSoundEffect(Config.SOUND_INDEX.HUIFU);
                                                                delegate.info2(
                                                                    Model.instance().magicData(
                                                                        magicIdx,
                                                                        Config.MAGIC_ATTR_NAME.NAME,
                                                                    ),
                                                                    function () {
                                                                        unit_4.defaultAction();
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 6:
                                                                _c.sent();
                                                                return [
                                                                    4,
                                                                    __attack(delegate, helper, unit_4),
                                                                ];
                                                            case 7:
                                                                ret_2 = _c.sent();
                                                                if (!ret_2) return [3, 20];
                                                                return [
                                                                    4,
                                                                    __attack(delegate, helper, unit_4),
                                                                ];
                                                            case 8:
                                                                ret_2 = _c.sent();
                                                                if (!ret_2) return [3, 20];
                                                                setCharInfoBykey(
                                                                    delegate.g_charinfo,
                                                                    unit_4,
                                                                    'mp',
                                                                    unit_4.mp_cur(),
                                                                );
                                                                unit_4.addMpCur(
                                                                    -Model.instance().magicData(
                                                                        magicIdx,
                                                                        Config.MAGIC_ATTR_NAME.EXPEND_MP,
                                                                    ),
                                                                );
                                                                return [3, 20];
                                                            case 9:
                                                                ret = unit_4.getMagicRate(magicIdx, 0, 1);
                                                                if (!(ret.weather < 1)) return [3, 11];
                                                                weather_name = '';
                                                                data_4 = Model.instance().magicData(
                                                                    magicIdx,
                                                                    Config.MAGIC_ATTR_NAME.WEATHER_RATE,
                                                                );
                                                                if (data_4) {
                                                                    weathers = new Set();
                                                                    for (
                                                                        weather_1 = BattleConfg.WEATHER.QING;
                                                                        weather_1 <= BattleConfg.WEATHER.XUE;
                                                                        weather_1++
                                                                    ) {
                                                                        k = String(weather_1);
                                                                        rate = 100;
                                                                        data_4.hasOwnProperty(k) && (rate = data_4[k]);
                                                                        rate > 0 && weathers.add(weather_1);
                                                                    }
                                                                    if (weathers.size > 0) {
                                                                        try {
                                                                            for (
                                                                                weathers_1 =
                                                                                    ((e_50 = void 0),
                                                                                    __values(weathers)),
                                                                                    weathers_1_1 = weathers_1.next();
                                                                                !weathers_1_1.done;
                                                                                weathers_1_1 = weathers_1.next()
                                                                            ) {
                                                                                weather_2 = weathers_1_1.value;
                                                                                weather_name +=
                                                                                    Model.instance().weatherConfig(
                                                                                        weather_2,
                                                                                    ).name + '、';
                                                                            }
                                                                        } catch (e_50_1) {
                                                                            e_50 = {
                                                                                error: e_50_1,
                                                                            };
                                                                        } finally {
                                                                            try {
                                                                                weathers_1_1 &&
                                                                                    !weathers_1_1.done &&
                                                                                    (_b = weathers_1.return) &&
                                                                                    _b.call(weathers_1);
                                                                            } finally {
                                                                                if (e_50) throw e_50.error;
                                                                            }
                                                                        }
                                                                        weather_name = weather_name.substring(
                                                                            0,
                                                                            weather_name.length - 1,
                                                                        );
                                                                    }
                                                                }
                                                                delegate.info2(
                                                                    "只有'" +
                                                                        weather_name +
                                                                        "'才可使用",
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 10:
                                                                _c.sent();
                                                                return [3, 4];
                                                            case 11:
                                                                target = void 0;
                                                                isAllScreen =
                                                                    Model.instance().magicData(
                                                                        magicIdx,
                                                                        Config.MAGIC_ATTR_NAME.ALL_SCREEN,
                                                                    ) || false;
                                                                if (!!isAllScreen) return [3, 18];
                                                                _c.label = 12;
                                                            case 12:
                                                                data7 = delegate.showMagickRange(unit_4, magicIdx);
                                                                if (!(0 == Tool.len(data7.targets))) return [3, 14];
                                                                delegate.info2(
                                                                    '范围内没有合法的目标单位',
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 13:
                                                                _c.sent();
                                                                delegate.destoryNodes(data7.tileds);
                                                                return [3, 17];
                                                            case 14:
                                                                delegate.cursorVisible(true);
                                                                return [
                                                                    4,
                                                                    selectTarget(delegate, helper, data7.targets),
                                                                ];
                                                            case 15:
                                                                c7 = _c.sent();
                                                                delegate.cursorVisible(false);
                                                                delegate.hideUnitAttackInfo(data7.targets);
                                                                delegate.destoryNodes(data7.tileds);
                                                                if (!c7) return [3, 17];
                                                                target = c7;
                                                                _c.label = 16;
                                                            case 16:
                                                                false;
                                                                _c.label = 17;
                                                            case 17:
                                                                if (!target) return [3, 4];
                                                                _c.label = 18;
                                                            case 18:
                                                                return [
                                                                    4,
                                                                    _magic(
                                                                        delegate,
                                                                        helper,
                                                                        unit_4,
                                                                        magicIdx,
                                                                        target,
                                                                    ),
                                                                ];
                                                            case 19:
                                                                _c.sent();
                                                                return [3, 20];
                                                            case 20:
                                                                return [3, 46];
                                                            case 21:
                                                                _loop_11 = async function() {
                                                                    var item, data_6, target;

                                                                    const __cor_gen_12 = __generator(this, function (_a) {
                                                                        switch (_a.label) {
                                                                            case 0:
                                                                                delegate.showUseProperty(
                                                                                    unit_4,
                                                                                    function (item2) {
                                                                                        item = item2;
                                                                                        helper.next();
                                                                                    },
                                                                                );
                                                                                return [4];
                                                                            case 1:
                                                                                _a.sent();
                                                                                if (!item) {
                                                                                    err = 5;
                                                                                    return [2, 'break'];
                                                                                }
                                                                                data_6 = delegate.showUsePropertyRange(
                                                                                    unit_4,
                                                                                    item,
                                                                                );
                                                                                delegate.cursorVisible(true);
                                                                                return [
                                                                                    4,
                                                                                    selectTarget(
                                                                                        delegate,
                                                                                        helper,
                                                                                        data_6.targets,
                                                                                    ),
                                                                                ];
                                                                            case 2:
                                                                                target = _a.sent();
                                                                                delegate.hideUnitAttackInfo(
                                                                                    data_6.targets,
                                                                                );
                                                                                delegate.destoryNodes(data_6.tileds);
                                                                                delegate.cursorVisible(false);
                                                                                if (!target) return [2, 'continue'];
                                                                                return [
                                                                                    4,
                                                                                    _usePro(
                                                                                        delegate,
                                                                                        helper,
                                                                                        unit_4,
                                                                                        target,
                                                                                        item,
                                                                                        function (err2) {
                                                                                            err = err2;
                                                                                        },
                                                                                    ),
                                                                                ];
                                                                            case 3:
                                                                                _a.sent();
                                                                                delegate.destoryNodes(data_6.tileds);
                                                                                if (err) {
                                                                                    err = 0;
                                                                                    return [2, 'continue'];
                                                                                }
                                                                                item.addCount(-1);
                                                                                item.count() < 1 &&
                                                                                    Model.instance()
                                                                                        .itemStore()
                                                                                        .del(item);
                                                                                return [2, 'break'];
                                                                        }
                                                                    });

                                                                    let __cor_res_12 = __cor_gen_12.next();

                                                                    while (!__cor_res_12.done) {
                                                                        const __cor_val_12 = __cor_res_12.value;

                                                                        if (__cor_val_12 && typeof __cor_val_12.then === 'function') {
                                                                            try {
                                                                                __cor_res_12 = __cor_gen_12.next(await __cor_val_12);
                                                                            } catch (__cor_err_12) {
                                                                                __cor_res_12 = __cor_gen_12.throw(__cor_err_12);
                                                                            }
                                                                        } else {
                                                                            __cor_res_12 = __cor_gen_12.next(await helper.wait());
                                                                        }
                                                                    }

                                                                    return __cor_res_12.value;
                                                                };
                                                                _c.label = 22;
                                                            case 22:
                                                                false;
                                                                return [4, _loop_11()];
                                                            case 23:
                                                                state_9 = _c.sent();
                                                                if ('break' === state_9) return [3, 24];
                                                                return [3, 22];
                                                            case 24:
                                                                return [3, 46];
                                                            case 25:
                                                                delegate.choiceBox2(
                                                                    '交换武器\n交换护具\n交换辅助装备',
                                                                    unit_4.unit().id(),
                                                                    function (idx) {
                                                                        sel_1 = idx - 1;
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 26:
                                                                _c.sent();
                                                                data_5 = delegate.showSwapRange(unit_4);
                                                                delegate.cursorVisible(true);
                                                                return [
                                                                    4,
                                                                    selectTarget(delegate, helper, data_5.targets),
                                                                ];
                                                            case 27:
                                                                target = _c.sent();
                                                                delegate.hideUnitAttackInfo(data_5.targets);
                                                                delegate.destoryNodes(data_5.tileds);
                                                                delegate.cursorVisible(false);
                                                                if (!target) return [2, 'continue'];
                                                                if (target == unit_4) return [2, 'continue'];
                                                                item1 = unit_4.unit().equip(sel_1);
                                                                if (!item1) return [3, 31];
                                                                ret = target.unit().canEquip(item1);
                                                                if (!(-1 == ret)) return [3, 29];
                                                                delegate.info2(
                                                                    target.unit().name(false) +
                                                                        '无法装备' +
                                                                        item1.name(),
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 28:
                                                                _c.sent();
                                                                return [2, 'continue'];
                                                            case 29:
                                                                if (!(0 != ret)) return [3, 31];
                                                                delegate.info2(
                                                                    target.unit().name(false) +
                                                                        '等级需' +
                                                                        ret +
                                                                        '级才能装备' +
                                                                        item1.name(),
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 30:
                                                                _c.sent();
                                                                return [2, 'continue'];
                                                            case 31:
                                                                item2 = target.unit().equip(sel_1);
                                                                if (!item2) return [3, 35];
                                                                ret = unit_4.unit().canEquip(item2);
                                                                if (!(-1 == ret)) return [3, 33];
                                                                delegate.info2(
                                                                    unit_4.unit().name(false) +
                                                                        '无法装备' +
                                                                        item2.name(),
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 32:
                                                                _c.sent();
                                                                return [2, 'continue'];
                                                            case 33:
                                                                if (!(0 != ret)) return [3, 35];
                                                                delegate.info2(
                                                                    unit_4.unit().name(false) +
                                                                        '等级需' +
                                                                        ret +
                                                                        '级才能装备' +
                                                                        item2.name(),
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 34:
                                                                _c.sent();
                                                                return [2, 'continue'];
                                                            case 35:
                                                                if (!(!item1 && !item2)) return [3, 37];
                                                                delegate.info2(
                                                                    '两人身上均无此装备',
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 36:
                                                                _c.sent();
                                                                return [2, 'continue'];
                                                            case 37:
                                                                return [
                                                                    4,
                                                                    _upMoveItem(delegate, helper, unit_4, item1),
                                                                ];
                                                            case 38:
                                                                node1 = _c.sent();
                                                                return [
                                                                    4,
                                                                    _upMoveItem(delegate, helper, target, item2),
                                                                ];
                                                            case 39:
                                                                node2 = _c.sent();
                                                                return [
                                                                    4,
                                                                    _downMoveItem(delegate, helper, node1, item2),
                                                                ];
                                                            case 40:
                                                                _c.sent();
                                                                return [
                                                                    4,
                                                                    _downMoveItem(delegate, helper, node2, item1),
                                                                ];
                                                            case 41:
                                                                _c.sent();
                                                                unit_4.unit().equipItem(void 0, sel_1);
                                                                target.unit().equipItem(void 0, sel_1);
                                                                item3 = item1 || item2;
                                                                category = item3.category();
                                                                target.unit().equipItem(item1, category);
                                                                unit_4.unit().equipItem(item2, category);
                                                                delegate.info2(
                                                                    '装备交换完成',
                                                                    function () {
                                                                        helper.next();
                                                                    },
                                                                );
                                                                return [4];
                                                            case 42:
                                                                _c.sent();
                                                                return [3, 46];
                                                            case 43:
                                                                delegate.cursorVisible(true);
                                                                data_attack = delegate.showAttackRange(
                                                                    unit_4,
                                                                    function (target) {
                                                                        var e_51, _a;
                                                                        var units = delegate.filterHitAreaUnit(
                                                                            target,
                                                                            Config.ATTACK_RANGE.ALL_SCREEN,
                                                                            122,
                                                                        );
                                                                        var ret = false;
                                                                        try {
                                                                            for (
                                                                                var units_10 =
                                                                                        ((e_51 = void 0),
                                                                                        __values(units)),
                                                                                    units_10_1 = units_10.next();
                                                                                !units_10_1.done;
                                                                                units_10_1 = units_10.next()
                                                                            ) {
                                                                                var unit2 = units_10_1.value;
                                                                                if (unit2 == unit_4) continue;
                                                                                ret = unit2.isInAttackRange(target);
                                                                                if (ret) break;
                                                                            }
                                                                        } catch (e_51_1) {
                                                                            e_51 = {
                                                                                error: e_51_1,
                                                                            };
                                                                        } finally {
                                                                            try {
                                                                                units_10_1 &&
                                                                                    !units_10_1.done &&
                                                                                    (_a = units_10.return) &&
                                                                                    _a.call(units_10);
                                                                            } finally {
                                                                                if (e_51) throw e_51.error;
                                                                            }
                                                                        }
                                                                        return ret;
                                                                    },
                                                                );
                                                                delegate.showNodes(data_attack.tileds, true);
                                                                return [
                                                                    4,
                                                                    selectTarget(
                                                                        delegate,
                                                                        helper,
                                                                        data_attack.targets,
                                                                    ),
                                                                ];
                                                            case 44:
                                                                target = _c.sent();
                                                                delegate.cursorVisible(false);
                                                                delegate.hideUnitAttackInfo(data_attack.targets);
                                                                delegate.destoryNodes(data_attack.tileds);
                                                                if (!target) return [2, 'continue'];
                                                                return [
                                                                    4,
                                                                    _attack_2(delegate, helper, unit_4, target),
                                                                ];
                                                            case 45:
                                                                _c.sent();
                                                                operFlag |= 4;
                                                                return [3, 46];
                                                            case 46:
                                                                if (!!err) return [3, 49];
                                                                return [
                                                                    4,
                                                                    _jiesuan(delegate, helper, delegate.g_charinfo),
                                                                ];
                                                            case 47:
                                                                _c.sent();
                                                                return [
                                                                    4,
                                                                    _chongsu(delegate, helper, delegate.g_charinfo),
                                                                ];
                                                            case 48:
                                                                _c.sent();
                                                                _c.label = 49;
                                                            case 49:
                                                                return [3, 51];
                                                            case 50:
                                                                unit_4.setPos(pos.x, pos.y);
                                                                unit_4.setAction2(-1, dir);
                                                                err = 4;
                                                                _c.label = 51;
                                                            case 51:
                                                                if (5 == err) {
                                                                    err = 0;
                                                                    return [2, 'continue'];
                                                                }
                                                                return [2, 'break'];
                                                        }
                                                    });

                                                    let __cor_res_11 = __cor_gen_11.next();

                                                    while (!__cor_res_11.done) {
                                                        const __cor_val_11 = __cor_res_11.value;

                                                        if (__cor_val_11 && typeof __cor_val_11.then === 'function') {
                                                            try {
                                                                __cor_res_11 = __cor_gen_11.next(await __cor_val_11);
                                                            } catch (__cor_err_11) {
                                                                __cor_res_11 = __cor_gen_11.throw(__cor_err_11);
                                                            }
                                                        } else {
                                                            __cor_res_11 = __cor_gen_11.next(await helper.wait());
                                                        }
                                                    }

                                                    return __cor_res_11.value;
                                                };
                                                _a.label = 11;
                                            case 11:
                                                false;
                                                return [4, _loop_10()];
                                            case 12:
                                                state_8 = _a.sent();
                                                if ('break' === state_8) return [3, 13];
                                                return [3, 11];
                                            case 13:
                                                if (4 == err) {
                                                    err = 0;
                                                    return [3, 1];
                                                }
                                                return [3, 14];
                                            case 14:
                                                if (err) {
                                                    if (3 == err) {
                                                        err = 0;
                                                        return [2, 'continue'];
                                                    }
                                                    return [2, 'break'];
                                                }
                                                return [4, unitDeath(delegate, helper)];
                                            case 15:
                                                _a.sent();
                                                return [2, 'break'];
                                        }
                                    });

                                    let __cor_res_10 = __cor_gen_10.next();

                                    while (!__cor_res_10.done) {
                                        const __cor_val_10 = __cor_res_10.value;

                                        if (__cor_val_10 && typeof __cor_val_10.then === 'function') {
                                            try {
                                                __cor_res_10 = __cor_gen_10.next(await __cor_val_10);
                                            } catch (__cor_err_10) {
                                                __cor_res_10 = __cor_gen_10.throw(__cor_err_10);
                                            }
                                        } else {
                                            __cor_res_10 = __cor_gen_10.next(await helper.wait());
                                        }
                                    }

                                    return __cor_res_10.value;
                                };
                                _b.label = 5;
                            case 5:
                                false;
                                return [4, _loop_9()];
                            case 6:
                                state_7 = _b.sent();
                                if ('break' === state_7) return [3, 7];
                                return [3, 5];
                            case 7:
                                delegate.destoryNodes(delegate.g_data.tileds);
                                if (err) {
                                    if (2 == err) {
                                        err = 0;
                                        return [3, 4];
                                    }
                                    return [3, 17];
                                }
                                if (delegate.isEnd()) {
                                    running = false;
                                    return [3, 17];
                                }
                                unit = delegate.g_data.unit;
                                _b.label = 8;
                            case 8:
                                val = unit.unit().skill(Config.SKILL_TYPE.YUHUI);
                                do {
                                    if (val) break;
                                    if (1 & operFlag) break;
                                    if (0 == (6 & operFlag)) break;
                                    val = unit.unit().skill(Config.SKILL_TYPE.POZHENG);
                                } while (false);
                                if (!val) return [3, 16];
                                if (!unit.isExist()) return [3, 16];
                                if (unit.isHunLuan()) return [3, 16];
                                if (unit.isMaBi()) return [3, 16];
                                delegate.notify(
                                    3,
                                    unit.unit().name() +
                                        ' 发动【' +
                                        val.name +
                                        '】，行动完可再次移动',
                                );
                                delegate.g_data = delegate._process(unit);
                                delegate.cursorVisible(true);
                                delegate.showNodes(delegate.g_data.tileds, true);
                                pos = unit.pos();
                                newPos = void 0;
                                data1 = void 0;
                                _b.label = 9;
                            case 9:
                                false;
                                delegate.waitCommand(helper);
                                return [4];
                            case 10:
                                data1 = _b.sent();
                                if (data1.cmd == BattleConfg.CTRL_TYPE.SEL_POINT) {
                                    pos_1 = data1.pos;
                                    if (!delegate.g_data.psHash.hasOwnProperty(pos_1.x + '_' + pos_1.y)) return [3, 9];
                                    newPos = pos_1;
                                    return [3, 11];
                                }
                                if (data1.cmd == BattleConfg.CTRL_TYPE.SEL_UNIT) {
                                    newPos = unit.pos();
                                    return [3, 11];
                                }
                                return [3, 9];
                            case 11:
                                delegate.destoryNodes(delegate.g_data.tileds);
                                delegate.cursorVisible(false);
                                if (!!(newPos.x == pos.x && newPos.y == pos.y)) return [3, 13];
                                delegate.unitMove(unit, newPos, delegate.g_data.psAry, function () {
                                    helper.next();
                                });
                                return [4];
                            case 12:
                                _b.sent();
                                _b.label = 13;
                            case 13:
                                delegate.run_script(function () {
                                    helper.next();
                                });
                                return [4];
                            case 14:
                                _b.sent();
                                _b.label = 15;
                            case 15:
                                false;
                                _b.label = 16;
                            case 16:
                                return [3, 17];
                            case 17:
                                if (err) {
                                    if (1 == err) {
                                        err = 0;
                                        return [2, 'continue'];
                                    }
                                    return [2, 'break'];
                                }
                                if (!running) return [2, 'break'];
                                if (!!delegate.nextNotOperUnit(type1)) return [3, 19];
                                delegate.msgBox2(
                                    '结束所有部队的命令吗？',
                                    function (ret) {
                                        helper.next(ret);
                                    },
                                );
                                return [4];
                            case 18:
                                ret = _b.sent();
                                if (0 == ret) return [2, 'break'];
                                _b.label = 19;
                            case 19:
                                return [2];
                        }
                    });

                    let __cor_res_9 = __cor_gen_9.next();

                    while (!__cor_res_9.done) {
                        const __cor_val_9 = __cor_res_9.value;

                        if (__cor_val_9 && typeof __cor_val_9.then === 'function') {
                            try {
                                __cor_res_9 = __cor_gen_9.next(await __cor_val_9);
                            } catch (__cor_err_9) {
                                __cor_res_9 = __cor_gen_9.throw(__cor_err_9);
                            }
                        } else {
                            __cor_res_9 = __cor_gen_9.next(await helper.wait());
                        }
                    }

                    return __cor_res_9.value;
                };
                _d.label = 9;
            case 9:
                false;
                return [4, _loop_8()];
            case 10:
                state_6 = _d.sent();
                if ('break' === state_6) return [3, 11];
                return [3, 9];
            case 11:
                if (!running) return [3, 22];
                _d.label = 12;
            case 12:
                if (type1 == Config.UNIT_TYPE.MINE && !delegate.isCollocation()) return [3, 15];
                return [4, _ai2(delegate, helper, type1)];
            case 13:
                _d.sent();
                _d.label = 14;
            case 14:
                false;
                _d.label = 15;
            case 15:
                if (!(type1 == Config.UNIT_TYPE.FRIEND || type1 == Config.UNIT_TYPE.AID)) return [3, 19];
                _d.label = 16;
            case 16:
                cs = [];
                units = delegate.units();
                isMine = type1 < Config.UNIT_TYPE.ENEMY;
                try {
                    for (
                        units_9 = ((e_48 = void 0), __values(units)), units_9_1 = units_9.next();
                        !units_9_1.done;
                        units_9_1 = units_9.next()
                    ) {
                        c = units_9_1.value;
                        if (!c.isExist()) continue;
                        if (c.isMine(true) != isMine) continue;
                        cs.push(c);
                    }
                } catch (e_48_1) {
                    e_48 = {
                        error: e_48_1,
                    };
                } finally {
                    try {
                        units_9_1 && !units_9_1.done && (_b = units_9.return) && _b.call(units_9);
                    } finally {
                        if (e_48) throw e_48.error;
                    }
                }
                if (0 == cs.length) return [3, 19];
                delegate.sortUnits(cs);
                if (cs.length < 1) return [3, 19];
                charinfo = {};
                try {
                    for (
                        cs_3 = ((e_49 = void 0), __values(cs)), cs_3_1 = cs_3.next();
                        !cs_3_1.done;
                        cs_3_1 = cs_3.next()
                    ) {
                        c = cs_3_1.value;
                        setCharInfoBykey(charinfo, c, 'state', {
                            state: BattleConfg.BATTLE_UNIT_STATUS.XD_STATUS,
                            remove: true,
                        });
                    }
                } catch (e_49_1) {
                    e_49 = {
                        error: e_49_1,
                    };
                } finally {
                    try {
                        cs_3_1 && !cs_3_1.done && (_c = cs_3.return) && _c.call(cs_3);
                    } finally {
                        if (e_49) throw e_49.error;
                    }
                }
                return [4, _jiesuan(delegate, helper, charinfo)];
            case 17:
                _d.sent();
                _d.label = 18;
            case 18:
                false;
                _d.label = 19;
            case 19:
                if (delegate.isEnd()) {
                    running = false;
                    return [3, 22];
                }
                return [4, restore(delegate, helper, type1)];
            case 20:
                _d.sent();
                _d.label = 21;
            case 21:
                ctypes_1_1 = ctypes_1.next();
                return [3, 4];
            case 22:
                return [3, 25];
            case 23:
                e_47_1 = _d.sent();
                e_47 = {
                    error: e_47_1,
                };
                return [3, 25];
            case 24:
                try {
                    ctypes_1_1 && !ctypes_1_1.done && (_a = ctypes_1.return) && _a.call(ctypes_1);
                } finally {
                    if (e_47) throw e_47.error;
                }
                return [7];
            case 25:
                if (!running) return [3, 30];
                delegate.addRound();
                delegate.run_script(function () {
                    helper.next();
                });
                return [4];
            case 26:
                _d.sent();
                return [4, unitDeath(delegate, helper)];
            case 27:
                _d.sent();
                if (delegate.isEnd()) {
                    running = false;
                    return [3, 30];
                }
                weather = delegate.weather();
                beginWeather = delegate.beginWeather();
                round = delegate.getRound();
                newWeather = beginWeather[round % beginWeather.length];
                if (!(weather != newWeather)) return [3, 29];
                delegate.switchWeather(newWeather, function () {
                    helper.next();
                });
                return [4];
            case 28:
                _d.sent();
                _d.label = 29;
            case 29:
                return [3, 2];
            case 30:
                return [4, _endProcess(delegate, helper)];
            case 31:
                _d.sent();
                return [2];
        }
    });

    let __cor_res_8 = __cor_gen_8.next();

    while (!__cor_res_8.done) {
        const __cor_val_8 = __cor_res_8.value;

        if (__cor_val_8 && typeof __cor_val_8.then === 'function') {
            try {
                __cor_res_8 = __cor_gen_8.next(await __cor_val_8);
            } catch (__cor_err_8) {
                __cor_res_8 = __cor_gen_8.throw(__cor_err_8);
            }
        } else {
            __cor_res_8 = __cor_gen_8.next(await helper.wait());
        }
    }

    return __cor_res_8.value;
}
export { ctrl_mine };
