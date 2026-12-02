import * as EngineCfg from './EngineCfg';
import * as Manager from './Manager';
import UserDefault from './UserDefault';
import * as Config from './Config';
import PyManager from './PyManager';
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
class Instance extends cc.Component {
    constructor() {
        super(...arguments);
        this.firstIntoHall = true;
        this.m_url = null;
        this.m_ver = '1.0.0';
        this.m_verCode = 1;
        this.m_userData = null;
        this.m_configData = null;
        this.m_updateData = null;
        this.videoInfo = null;
        this.raceAward = null;
        this.m_R_index = 0;
        this.hw_budan = false;
        this.m_lastSeekAdtype = 0;
        this.m_projectInfo = null;
        this.liuHaiH = 0;
        this.m_share_time = 0;
        this.m_gameCfg = null;
    }
    reset() {}
    onLoadScene(scene, data) {}
    replaceScene(sceneName, data) {
        void 0 === data && (data = null);
        var idx = sceneName.indexOf('LoginScene');
        if (-1 != idx) {
            var scene = Manager.getManager().getCurScene();
            if (-1 != scene.m_name.indexOf('LoginScene')) {
                Manager.getManager().addCmd(this, EngineCfg.CMDS.END_GAME);
                return true;
            }
        }
        return false;
    }
    loadSceneOver(sceneName) {
        var idx = sceneName.indexOf('LoginScene');
        -1 != idx && this.reset();
    }
    getMeff(idx) {
        return Manager.getManager().m_jsons[Config.CONFIG.MEFF].json[idx];
    }
    getExData() {
        return Manager.getManager().m_jsons[Config.CONFIG.EX_DATA].json;
    }
    getUpdateMeta(name, def) {
        var data = Manager.getManager().m_jsons[Config.CONFIG.INDEX_INFO].json;
        if (data.hasOwnProperty(name)) return String(data[name]);
        return def;
    }
    getUpdateInt(name, def) {
        var data = Manager.getManager().m_jsons[Config.CONFIG.INDEX_INFO].json;
        if (data.hasOwnProperty(name)) return Number(data[name]);
        return def;
    }
    getMeta(name, def) {
        void 0 === def && (def = void 0);
        if (this.m_projectInfo.hasOwnProperty(name)) return String(this.m_projectInfo[name]);
        return def;
    }
    getMetaInt(name, def) {
        void 0 === def && (def = 0);
        if (this.m_projectInfo.hasOwnProperty(name)) return Number(this.m_projectInfo[name]);
        return def;
    }
    getHandyScript(idx) {
        return Manager.getManager().m_jsons[idx];
    }
    userAddGold(gold) {
        var result;
        result =
            0 == gold.indexOf('-')
                ? Instance.string_sub(this.m_userData.gold, String(gold).substring(1))
                : Instance.string_add(this.m_userData.gold, String(gold));
        this.setUserGold(result);
    }
    setUserGold(gold) {
        this.m_userData.gold = gold;
        Manager.getManager().dispatchEvent('GOLD_CHANGE', null, true);
    }
    runCmd(cmd) {
        var ret = true;
        var opt = cmd[1];
        if (opt == Config.EX_CMDS.TOAST) Manager.getManager().cmdToast(cmd[2]);
        else if (opt == Config.EX_CMDS.EVENT) Manager.getManager().dispatchEvent(cmd[2], cmd[3], cmd[4]);
        else if (opt == Config.EX_CMDS.CTRL_TCP) {
            var scene = Manager.getManager().getCurScene();
            var tcp = scene.m_tcp;
            tcp && tcp.setGameingState(true);
        } else ret = false;
        return ret;
    }
    cmdToast(info) {
        var scene = Manager.getManager().getCurScene();
        if (!scene) return;
        if (scene.hasLayer(Instance.LAYER.ToastLayer)) {
            var toast = scene.getLayer(Instance.LAYER.ToastLayer);
            toast.createItem(info);
        } else Manager.getManager().addLayer(Instance.LAYER.ToastLayer, info);
    }
    addLayer(info, data, is_model) {
        void 0 === data && (data = null);
        void 0 === is_model && (is_model = false);
        var scene = Manager.getManager().getCurScene();
        if (!scene) return;
        scene.addLayer(info, data, is_model);
    }
    releaseSelf() {
        this.reset();
    }
    removeLayer(info) {
        Manager.getManager().getCurScene().removeLayer(info);
    }
    onInitLayer(layer) {}
    static nums(obj) {
        var n = 0;
        for (var _ in obj) n++;
        return n;
    }
    static date_format(format, time) {
        var t = new Date(1e3 * Number(time));
        var tf = function (i) {
            return (i < 10 ? '0' : '') + i;
        };
        return format.replace(/yyyy|MM|dd|HH|mm|ss/g, function (a) {
            switch (a) {
                case 'yyyy':
                    return tf(t.getFullYear());
                case 'MM':
                    return tf(t.getMonth() + 1);
                case 'mm':
                    return tf(t.getMinutes());
                case 'dd':
                    return tf(t.getDate());
                case 'HH':
                    return tf(t.getHours());
                case 'ss':
                    return tf(t.getSeconds());
            }
        });
    }
    loginSuccess() {}
    callPyScript(funcName, global_vars, params) {
        var script = this._commonPyScript;
        for (var key in global_vars) script.add_var(key, global_vars[key]);
        script.call(funcName, params);
        while (script.running()) script.run();
        var ret = script.stackTop();
        script.reset();
        return ret;
    }
    onInit(layerPrefabs) {
        this.m_gameCfg = Manager.getManager().m_jsons[Config.CONFIG.GAME_CFG].json;
        this._commonPyScript = new PyManager(void 0);
        this._commonPyScript.loadBin(Manager.getManager().commonPyScript);
        var t2 = UserDefault.getInstance().getIntegerForKey('GAME_SPEED', 0);
        0 != t2 && cc.director.getScheduler().setTimeScale(1 + t2);
        if (typeof jsb !== 'undefined' && jsb.fileUtils) {
            this.m_projectInfo = JSON.parse(jsb.fileUtils.getStringFromFile('assets/info.json'));
        } else {
            // Web / editor preview has no jsb: use the serialized info JsonAsset.
            var infoAsset = Manager.getManager().m_jsons[Config.CONFIG.INDEX_INFO];
            this.m_projectInfo = infoAsset && infoAsset.json ? infoAsset.json : {};
        }
        this.m_url = this.getHttpUrlByChannelName();
        this.m_ver = this.getMeta('versionName');
        cc.macro['ENABLE_MULTI_TOUCH'] = true;
        var prefabs = {};
        prefabs[Instance.LAYER.ProgressLayer[1]] = layerPrefabs[0];
        prefabs[Instance.LAYER.ToastLayer[1]] = layerPrefabs[1];
        prefabs[Instance.LAYER.LoadLayer[1]] = layerPrefabs[2];
        Manager.getManager()._pushLoadRes(prefabs);
        Manager.getManager().addEventListener('HTTP_SHOW_LOADING', this, (show) => {
            show ? Manager.getManager().addLayer(Instance.LAYER.LoadLayer) : this.removeLayer(Instance.LAYER.LoadLayer);
        });
        Manager.getManager().addEventListener('KEYCODE_BACK', this, function () {
            Manager.getManager().getCurScene().onBack();
        });
        return Config.STAGE.WELCOME;
    }
    setIncome(income) {
        this.m_userData.income = income;
    }
    setLevelUp(lv) {
        lv = Math.max(1, Number(lv));
        if (this.m_userData.level == lv) return;
        this.m_userData.level = lv;
        Manager.getManager().dispatchEvent('USER_LEVEL_UP', lv);
    }
    getHttpUrlByChannelName() {
        return 'http://120.24.20.103:8083/api.php';
    }
    onSendUrl(data, ex_data) {
        null == ex_data.ignore_ver && (data.ver = this.m_ver);
        if (this.m_userData) {
            data.uid = this.m_userData.id;
            if (!this.m_userData.skey) {
                var kk = void 0;
                kk();
            }
            data.skey = this.m_userData.skey;
        }
    }
    static moneyFormat(number) {
        var ret = String(number);
        var len = ret.length;
        len > 9
            ? (ret = ret.substring(0, len - 8) + '.' + ret.substring(len - 8, 1) + '亿')
            : len > 6 && (ret = ret.substring(0, len - 4) + '.' + ret.substring(len - 4, 1) + '万');
        return ret;
    }
    static glodConverToString(number) {
        var e_1, _a;
        if (number.length < 4) return number;
        var str = String(number);
        str = str.trim();
        var ret = str;
        var len = str.length;
        var vs = [
            [45, 42, 'j'],
            [42, 39, 'i'],
            [39, 36, 'h'],
            [36, 33, 'g'],
            [33, 30, 'f'],
            [30, 27, 'e'],
            [27, 24, 'd'],
            [24, 21, 'c'],
            [21, 18, 'b'],
            [18, 15, 'a'],
            [15, 12, 'T'],
            [12, 9, 'B'],
            [9, 6, 'M'],
            [6, 3, 'K'],
        ];
        var over = false;
        try {
            for (var vs_1 = __values(vs), vs_1_1 = vs_1.next(); !vs_1_1.done; vs_1_1 = vs_1.next()) {
                var ary = vs_1_1.value;
                if (len > ary[1]) {
                    var idx = len - ary[1];
                    ret = str.substring(0, idx) + '.' + str.substring(idx, 1) + ary[2];
                    over = true;
                    break;
                }
                if (over) break;
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                vs_1_1 && !vs_1_1.done && (_a = vs_1.return) && _a.call(vs_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        return ret;
    }
    static string_percent(arg0, arg1) {
        var ret = 0;
        do {
            if (Math.max(arg1.length, arg0.length) < 10) {
                ret = Number(arg0) / Number(arg1);
                break;
            }
            var n = arg1.length - arg0.length;
            if (n > 2) break;
            if (n < 0) {
                ret = 100;
                break;
            }
            n = Math.min(arg1.length, arg0.length) - 3;
            var v0 = Number(arg0.substring(0, arg0.length - n));
            var v1 = Number(arg1.substring(0, arg1.length - n));
            ret = v0 / v1;
        } while (false);
        return ret;
    }
    static string_cmp(arg0, arg1) {
        var result = 0;
        do {
            arg0 = this.remove_left_zero(String(arg0).trim());
            arg1 = this.remove_left_zero(String(arg1).trim());
            var len0 = arg0.length;
            var len1 = arg1.length;
            var ret = len0 - len1;
            if (0 != ret) {
                result = ret;
                break;
            }
            for (var i = 0; i < len0; i++) {
                var n1 = Number(arg0.charAt(i));
                var n2 = Number(arg1.charAt(i));
                if (n1 != n2) {
                    ret = n1 - n2;
                    0 != ret && (result = ret);
                    break;
                }
            }
        } while (false);
        return result;
    }
    static string_sub(arg0, arg1) {
        var result = this.string_cmp(arg0, arg1);
        if (0 == result) return '0';
        arg0 = this.remove_left_zero(String(arg0).trim());
        arg1 = this.remove_left_zero(String(arg1).trim());
        var flag_N = result < 0;
        if (flag_N) {
            var temp = arg0;
            arg0 = arg1;
            arg1 = temp;
        }
        var ret = '';
        var len0 = arg0.length;
        var len1 = arg1.length;
        var len = Math.max(len0, len1);
        var flag_c = 1;
        for (var i = 0; i < len; i++) {
            var v0 = 0;
            i < len0 && (v0 = Number(arg0.charAt(len0 - (i + 1))));
            var v1 = 0;
            i < len1 && (v1 = Number(arg1.charAt(len1 - (i + 1))));
            var v2 = v0 - v1 - (1 == flag_c ? 0 : 1);
            flag_c = v2 < 0 ? 0 : 1;
            0 == flag_c && (v2 += 10);
            ret = v2 + ret;
        }
        ret = this.remove_left_zero(ret);
        flag_N && (ret = '-' + ret);
        return ret;
    }
    static remove_left_zero(ret) {
        var n = 0;
        for (var i = 0; i < ret.length; i++) {
            if ('0' != ret.charAt(i)) break;
            n++;
        }
        n > 0 && (ret = ret.substring(n));
        return ret;
    }
    static string_add(arg0, arg1) {
        arg0 = this.remove_left_zero(String(arg0).trim());
        arg1 = this.remove_left_zero(String(arg1).trim());
        var ret = '';
        var len0 = arg0.length;
        var len1 = arg1.length;
        var pos = 0;
        var len = Math.max(len0, len1);
        var flag_c = 0;
        for (var i = 0; i < len; i++) {
            var v0 = 0;
            i < len0 && (v0 = Number(arg0.charAt(len0 - (i + 1))));
            var v1 = 0;
            i < len1 && (v1 = Number(arg1.charAt(len1 - (i + 1))));
            var v2 = v0 + v1 + flag_c;
            flag_c = v2 >= 10 ? 1 : 0;
            v2 %= 10;
            ret = v2 + ret;
        }
        1 == flag_c && (ret = '1' + ret);
        return ret;
    }
    getClip() {
        return '';
    }
    encodeName(name) {
        return name.substring(1, name.length - 1);
    }
    parseName(len, str, ishide) {
        void 0 === ishide && (ishide = true);
        if (!str || len < 1) return '';
        var n = str.length;
        var i = 0;
        var p = 0;
        while (i < n && len > 0) {
            p = str.charCodeAt(i) < 256 ? 1 : 2;
            if (len < p) break;
            len -= p;
            i++;
        }
        var t = str.substring(0, i);
        i < n && ishide && (t += '...');
        return t;
    }
    createTime(func, delay, once) {
        void 0 === once && (once = null);
        once ? this.scheduleOnce(func, delay) : this.schedule(func, delay, cc.macro.REPEAT_FOREVER, 0);
        return func;
    }
    removeTime(fn) {
        this.unschedule(fn);
    }
    morningTime(time) {
        var time2 = time - ((time + 28800) % 86400);
        return time2;
    }
    addEvent(self, node, callbacks, data, component, eventname) {
        void 0 === data && (data = null);
        void 0 === component && (component = 'cc.Button');
        void 0 === eventname && (eventname = 'clickEvents');
        var event = new cc.Component.EventHandler();
        event.target = self.node;
        event.component = self.name.match('<(.*)>')[1];
        event.handler = callbacks;
        event.customEventData = data;
        var btntag = node.getComponent(component);
        if (!btntag) {
            var kk = void 0;
            kk();
        }
        btntag[eventname].push(event);
    }
    static range(value, min, max) {
        return Math.max(min, Math.min(value || 0, max));
    }
    toHall(vid) {
        void 0 === vid && (vid = 0);
        this.replaceScene(Config.STAGE.HALL_SCENE);
    }
    playGameCount() {}
    getPackageVerCode() {
        var versionCode = UserDefault.getInstance().getStringForKey('packageVersionCode', '');
        0 == versionCode.length && (versionCode = this.getMeta('versionCode'));
        return versionCode;
    }
    getGameInfoByVid(vid) {
        var e_2, _a;
        var result = {};
        for (var key in this.m_gameCfg) {
            var value = this.m_gameCfg[key];
            for (var key1 in value) {
                var value2 = value[key1];
                if (value2.hasOwnProperty('vid')) {
                    var vids = value2.vid;
                    try {
                        for (
                            var vids_1 = ((e_2 = void 0), __values(vids)), vids_1_1 = vids_1.next();
                            !vids_1_1.done;
                            vids_1_1 = vids_1.next()
                        ) {
                            var vid1 = vids_1_1.value;
                            if (vid1 == vid) {
                                result['vid'] = vid;
                                result['nick'] = value2.nick;
                                result['type'] = key;
                                for (var iter in value) void 0 == value[iter].vid && (result[iter] = value[iter]);
                                return result;
                            }
                        }
                    } catch (e_2_1) {
                        e_2 = {
                            error: e_2_1,
                        };
                    } finally {
                        try {
                            vids_1_1 && !vids_1_1.done && (_a = vids_1.return) && _a.call(vids_1);
                        } finally {
                            if (e_2) throw e_2.error;
                        }
                    }
                }
            }
        }
        return null;
    }
    getFrontPath(path) {
        var idx = path.lastIndexOf('/');
        if (-1 == idx) return null;
        return path.slice(0, idx);
    }
    static sort(ary, func) {
        for (var i = 0; i < ary.length - 1; i++)
            for (var j = i + 1; j < ary.length; j++)
                if (!func(ary[i], ary[j])) {
                    var t = ary[i];
                    ary[i] = ary[j];
                    ary[j] = t;
                }
    }
    static stringInsert(input, idx, str) {
        var l = '';
        idx > 0 && (l = input.substring(0, idx));
        var r = '';
        idx < input.length && (r = input.substring(idx, input.length));
        return l + str + r;
    }
    static stringRemove(input, s, e) {
        var l = '';
        s > 0 && (l = input.substring(0, s));
        var r = '';
        e < input.length && (r = input.substring(e, input.length));
        return l + r;
    }
    static format(format) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) args[_i - 1] = arguments[_i];
        return this.format2(format, args);
    }
    static format2(format, args) {
        var i = 0;
        var start = 0;
        while (true) {
            var idx = format.indexOf('%', start);
            if (-1 == idx) break;
            var len = 0;
            var v = void 0;
            var key = '%';
            while (true) {
                idx += 1;
                if (idx >= format.length) break;
                var c1 = format.charCodeAt(idx);
                if (c1 >= 50 && c1 <= 57) {
                    key += format[idx];
                    len = c1 - 48;
                    continue;
                }
                if (100 == c1) v = String(args[i++]);
                else {
                    if (115 != c1) break;
                    v = args[i++];
                }
                key += format[idx];
                break;
            }
            if (!v) {
                start = idx + 1;
                continue;
            }
            while (v.length < len) v = '0' + v;
            format = format.replace(key, v);
        }
        return format;
    }
    PrefixInteger(num, n) {
        return (Array(n).join('0') + num).slice(-n);
    }
    static concat(ary, sp) {
        var e_3, _a;
        void 0 === sp && (sp = null);
        var ret = '';
        var first = true;
        try {
            for (var ary_1 = __values(ary), ary_1_1 = ary_1.next(); !ary_1_1.done; ary_1_1 = ary_1.next()) {
                var iter = ary_1_1.value;
                first ? (first = false) : sp && (ret += sp);
                ret += iter;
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
        return ret;
    }
    getVidByMoney(vid) {
        if (!this.m_configData.RoomInfo) return 0;
        var idx = vid % 10;
        var vidn = vid - idx;
        var selidx = -1;
        idx = Math.max(1, Math.min(3, idx));
        do {
            if (
                this.m_configData.RoomInfo[idx - 1].min_money <= this.m_userData.money &&
                this.m_configData.RoomInfo[idx - 1].max_money >= this.m_userData.money
            ) {
                selidx = idx;
                break;
            }
            var k = void 0;
            for (var kk in this.m_configData.RoomInfo) {
                var v = this.m_configData.RoomInfo[kk];
                if (v.min_money <= this.m_userData.money && this.m_userData.money <= v.max_money) {
                    selidx = Number(kk) + 1;
                    break;
                }
            }
        } while (false);
        if (-1 == selidx) return 0;
        return vidn + selidx;
    }
    setButtonState(n, Material) {
        var e_4, _a;
        try {
            for (var _b = __values(n.children), _c = _b.next(); !_c.done; _c = _b.next()) {
                var v = _c.value;
                v.getComponent(cc.Sprite) && v.getComponent(cc.Sprite).setMaterial(0, Material);
                v.getComponent(cc.Label) && v.getComponent(cc.Label).setMaterial(0, Material);
                v.childrenCount > 0 && this.setButtonState(v, Material);
            }
        } catch (e_4_1) {
            e_4 = {
                error: e_4_1,
            };
        } finally {
            try {
                _c && !_c.done && (_a = _b.return) && _a.call(_b);
            } finally {
                if (e_4) throw e_4.error;
            }
        }
    }
    channelName() {
        return this.getMeta('CHANNEL_NAME');
    }
    isSpecialChannel() {
        var name = this.channelName();
        if ('huawei' == name || 'xiaomi' == name || 'oppo' == name || 'vivo' == name) return true;
        return false;
    }
    static LAYER = {
        ProgressLayer: [100, 'Global/scene/ProgressLayer'],
        ToastLayer: [102, 'Global/scene/ToastLayer'],
        LoadLayer: [103, 'Global/scene/LoadLayer'],
        LoadGameLayer: [107, 'Global/scene/LoadGameLayer'],
        MagicLayer: [108, 'Global/scene/MagicLayer'],
        PropertyLayer: [109, 'Global/scene/PropertyLayer'],
        ItemLayer: [110, 'Global/scene/ItemLayer'],
        TerrainLayer: [111, 'Global/scene/TerrainLayer'],
        InfoLayer: [112, 'Global/scene/InfoLayer'],
        ItemUpgradeLayer: [113, 'Global/scene/ItemUpgradeLayer'],
        SaveLayer: [114, 'Global/scene/SaveLayer'],
        MsgBox: [115, 'Global/scene/MsgBox'],
        ChooseLayer: [116, 'Global/scene/ChooseLayer'],
        MsgBox2: [117, 'Global/scene/MsgBox2'],
        MsgBox3: [118, 'Global/scene/MsgBox3'],
        TreasureLayer: [119, 'Global/scene/TreasureLayer'],
        SettingLayer: [121, 'Global/scene/SettingLayer'],
        ForcesListLayer: [122, 'Global/scene/ForcesListLayer'],
        UnitInfoLayer: [123, 'Global/scene/UnitInfoLayer'],
        MsgBox4: [116, 'Global/scene/MsgBox4'],
    };
}
export default Instance;
