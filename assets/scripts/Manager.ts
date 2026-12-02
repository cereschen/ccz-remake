import Instance from './Instance';
import JSEvent from './JSEvent';
import * as EngineCfg from './EngineCfg';
function getManager() {
    return Manager.getInstance();
}
export { getManager };
const { ccclass, property } = cc._decorator;
@ccclass
class Manager extends Instance {
    constructor() {
        super(...arguments);
        this.m_jsons = [];
        this.m_layerPrefabs = [];
        this.m_imgs = [];
        this.commonPyScript = null;
        this.clickEff = null;
        this.cancelEff = null;
        this.m_cmds = null;
        this.m_process = null;
        this.m_curScene = null;
        this.m_event = null;
        this.m_count = 0;
        this.m_delay = 0;
        this.m_loadingN = 0;
        this.m_loadingP = 0;
        this._isProduct = true;
    }
    static getInstance() {
        return Manager.m_instance;
    }
    isProduct() {
        return this._isProduct;
    }
    onLoad() {
        Manager.m_instance = this;
        cc.game.addPersistRootNode(this.node);
        cc.debug.setDisplayStats(false);
        this.launch();
    }
    launch() {
        this.m_cmds = [];
        this.m_process = [];
        this.addCmd(this, EngineCfg.CMDS.INIT);
    }
    getCurScene() {
        return this.m_curScene;
    }
    addCmd(target, cmd, data, insert) {
        void 0 === data && (data = null);
        void 0 === insert && (insert = false);
        data || (data = []);
        data.unshift(cmd);
        data.unshift(target);
        insert ? this.m_cmds.unshift(data) : this.m_cmds.push(data);
    }
    removeCmdByTarget(target) {
        var i = 0;
        while (i < this.m_cmds.length) this.m_cmds[i][0] == target ? this.m_cmds.splice(i, 1) : i++;
    }
    update(dt) {
        if (this.m_delay > 0) {
            this.m_delay -= 1;
            return;
        }
        try {
            for (var i = this.m_process.length - 1; i >= 0; i--) {
                var p = this.m_process[i];
                p && p.process && p.process(dt);
            }
            while (true) {
                if (!(this.m_cmds.length > 0 && 0 == this.m_count)) break;
                var cmd = this.m_cmds.shift();
                if (cmd && this.runCmd(cmd)) break;
            }
        } catch (err) {
            getManager().dispatchEvent('UPLOAD_TXT', {
                stack: err.stack,
            });
        }
    }
    addEventListener(eventName, obj, func, once) {
        void 0 === once && (once = false);
        return this.m_event.addEventListener(eventName, obj, func, once);
    }
    getRandomEventName() {
        return this.m_event.getNextIdx();
    }
    removeEventListener(key) {
        this.m_event.removeEventListener(key);
    }
    removeEventListenerByTarget(obj) {
        this.m_event.removeEventListenerByTarget(obj);
    }
    dispatchEvent(eventName, params, atOnce, del) {
        void 0 === params && (params = null);
        void 0 === atOnce && (atOnce = false);
        void 0 === del && (del = false);
        this.m_event.dispatchEvent(eventName, params, atOnce, del);
    }
    addToProcess(obj) {
        this.m_process.push(obj);
    }
    removeProcess(obj) {
        for (var i in this.m_process) {
            var v = this.m_process[i];
            if (v == obj) {
                this.m_process.splice(parseInt(i), 1);
                break;
            }
        }
    }
    seekNodeByName(name, returnNode) {
        if (!returnNode) {
            return returnNode;
        }
        var names;
        names = 'string' == typeof name ? (-1 != name.indexOf('/') ? name.split('/') : [name]) : name;
        for (var i = 0; i < names.length; i++) {
            returnNode = returnNode.getChildByName(names[i]);
        }
        return returnNode;
    }
    getLoadResByName(path) {
        if (this.m_prefabs && this.m_prefabs[path]) return this.m_prefabs[path];
        return null;
    }
    runCmd(cmd) {
        var ret = false;
        do {
            if (super.runCmd(cmd)) break;
            var opt = cmd[1];
            switch (opt) {
                case EngineCfg.CMDS.REPLACE_SCENE:
                    this._replaceScene(cmd[2], cmd[3]);
                    break;
                case EngineCfg.CMDS.INIT:
                    this._onInit();
                    break;
                case EngineCfg.CMDS.RESTART:
                    this.releaseSelf();
                    if (typeof jsb !== 'undefined' && jsb.fileUtils) jsb.fileUtils.purgeCachedEntries();
                    cc.game.restart();
                    break;
                case EngineCfg.CMDS.PAUSE:
                    this.changeN(true);
                    break;
                case EngineCfg.CMDS.RESUME:
                    this.changeN(false);
                    break;
                case EngineCfg.CMDS.DELAY:
                    this.m_delay = cmd[2];
                    break;
                case EngineCfg.CMDS.END_GAME:
                    cc.game.end();
                    break;
                case EngineCfg.CMDS.CALL_FUNC:
                    cmd[2](cmd[3]);
                    break;
                case EngineCfg.CMDS.PUSH_LAYER:
                    if (!this.m_curScene) break;
                    this.m_curScene.pushLayer(cmd[2], cmd[3], cmd[4]);
            }
            ret = true;
        } while (false);
        return ret;
    }
    restart() {
        this.addCmd(this, EngineCfg.CMDS.DELAY, [60]);
        this.addCmd(this, EngineCfg.CMDS.RESTART);
    }
    changeN(n) {
        this.m_count += n ? 1 : -1;
    }
    _onInit() {
        this.m_event = JSEvent.getInstance();
        this.m_count = 0;
        this.m_delay = 0;
        this.m_loadingN = 0;
        this.m_loadingP = 0;
        this.m_prefabs = {};
        cc.game.on(cc.game.EVENT_HIDE, (event) => {
            this.onBackHomeEvent(false);
        });
        cc.game.on(cc.game.EVENT_SHOW, (event) => {
            this.onBackHomeEvent(true);
        });
        cc.systemEvent.on(
            cc.SystemEvent.EventType.KEY_UP,
            (event) => {
                event.keyCode == cc.macro.KEY.back && this.dispatchEvent('KEYCODE_BACK');
            },
            this,
        );
        this.addEventListener('showLoading', this, this.onShowLoading.bind(this));
        var path = this.onInit(this.m_layerPrefabs);
        this._loadSceneOver(path);
    }
    static platform() {
        if (cc.sys.platform == cc.sys.ANDROID) return 'android';
        if (cc.sys.platform == cc.sys.IPHONE) return 'ios';
        return 'web';
    }
    onBackHomeEvent(data) {
        var scene = this.getCurScene();
        scene && scene.onBackHomeEvent(data);
    }
    onDestory() {
        this.m_event = null;
    }
    showLoading(show) {
        do {
            this.m_loadingN += show ? 1 : -1;
            if (!(this.m_loadingN >= 0 && this.m_loadingN <= 1)) break;
            this.dispatchEvent('showLoading', 1 == this.m_loadingN);
        } while (false);
    }
    _pushLoadRes(obj) {
        for (var key in obj) this.m_prefabs[key] = obj[key];
    }
    _replaceScene(path, data) {
        var info = this.reloadSceneResource(path, data);
        info
            ? this._onEnterScene([path, data])
            : this.addEventListener('RELOAD_SCENE_SUCC', this, this._onEnterScene.bind(this), true);
    }
    reloadSceneResource(path, data) {
        void 0 === data && (data = null);
        var resource = cc.loader.getRes(path);
        if (resource) return true;
        this.changeN(true);
        this.showLoading(true);
        cc.director.preloadScene(
            path,
            function (completedCount, totalCount, item) {
                var n = completedCount / totalCount;
                this.setLoadProgress(n);
            }.bind(this),
            (error) => {
                this.showLoading(false);
                if (error) return;
                this.dispatchEvent('RELOAD_SCENE_SUCC', [path, data], true);
            },
        );
        return false;
    }
    _onEnterScene(ary) {
        var path = ary[0];
        var data = ary[1];
        if (this.m_curScene) {
            this.m_curScene._onRelease();
            this.m_curScene = null;
        }
        cc.director.loadScene(path, () => {
            this.changeN(false);
            this._loadSceneOver(path, data);
        });
    }
    _loadSceneOver(path, data) {
        void 0 === data && (data = null);
        this.loadSceneOver(path);
        var scene1 = cc.director.getScene();
        scene1.autoReleaseAssets = true;
        var canvas = scene1.getChildByName('Canvas');
        var idx = path.lastIndexOf('/');
        if (-1 != idx) {
            idx++;
            path = path.substring(idx);
        }
        console.log('path', path);
        var scene2 = canvas.getComponent(path);
        scene2.m_name = path;
        this.m_curScene = scene2;
        this.onLoadScene(scene2, data);
        scene2._onInit(data);
    }
    setLoadProgress(p) {
        if (this.m_loadingP != p) {
            this.dispatchEvent('setProgress', p, true);
            this.m_loadingP = p;
        }
    }
    replaceScene(sceneName, data) {
        void 0 === data && (data = null);
        if (super.replaceScene(sceneName, data)) return;
        this.addCmd(this, EngineCfg.CMDS.REPLACE_SCENE, [sceneName, data]);
        return true;
    }
    onShowLoading(show) {
        var scene = this.getCurScene();
        if (!scene) return;
        show ? scene.addLayer(Instance.LAYER.ProgressLayer) : scene.removeLayer(Instance.LAYER.ProgressLayer);
    }
    byteAryToJson(t, encode) {
        void 0 === encode && (encode = false);
        var jsonStr = '';
        for (var i = 0; i < t.length; i++) {
            var v = t[i];
            v ^= 16;
            var n = 0;
            if (0 != (128 & v)) {
                n++;
                if (0 != (192 & v)) {
                    n++;
                    0 != (32 & v) && n++;
                }
            }
            if (n > 0) {
                var flag = 255;
                for (var j = 0; j < n; j++) flag &= ~(1 << (7 - j));
                var val = flag & (16 ^ t[i]);
                for (var j = 1; j < n; j++) {
                    var v2 = t[i + j];
                    v2 ^= 16;
                    val <<= 6;
                    val |= 63 & v2;
                }
                jsonStr += String.fromCharCode(val);
                i += n - 1;
            } else jsonStr += String.fromCharCode(v);
        }
        if (encode)
            while (true) {
                if (-1 == jsonStr.indexOf('\\\\u')) break;
                jsonStr = jsonStr.replace('\\\\u', '\\u');
            }
        jsonStr = jsonStr.substring(jsonStr.indexOf('{'), jsonStr.length);
        return jsonStr;
    }
    JsonToByteAry(t, xor) {
        void 0 === xor && (xor = true);
        var ret = null;
        do {
            var str = JSON.stringify(t);
            var ary = [];
            for (var i = 0; i < str.length; i++) {
                var code = str.charCodeAt(i);
                if (xor) {
                    if (code > 256) {
                        var kk = void 0;
                        kk();
                        var utfarr = this.unicodeToUtf8(code);
                        for (var u = 0; u < utfarr.length; u++) utfarr[u] ^= 16;
                        ary = ary.concat(utfarr);
                    } else ary.push(16 ^ code);
                } else code > 256 ? (ary = ary.concat(this.unicodeToUtf8(code))) : ary.push(code);
            }
            if (xor) {
                var k = ary.length;
                ary.unshift((k >> 24) & 255);
                ary.unshift((k >> 16) & 255);
                ary.unshift((k >> 8) & 255);
                ary.unshift(255 & k);
                ret = new Uint8Array(ary);
            } else ret = new Uint8Array(ary);
        } while (false);
        return ret;
    }
    unicodeToUtf8(code) {
        var back = [];
        if (0 <= code && code <= 127) back.push(code);
        else if (128 <= code && code <= 2047) {
            back.push(192 | (31 & (code >> 6)));
            back.push(128 | (63 & code));
        } else if ((2048 <= code && code <= 55295) || (57344 <= code && code <= 65535)) {
            back.push(224 | (15 & (code >> 12)));
            back.push(128 | (63 & (code >> 6)));
            back.push(128 | (63 & code));
        }
        return back;
    }
    static addDownloadRequest(url, path, outtime, ev_key) {}
    static addSubmitRequest(url, path, ev_key) {}
    static helper(params) {
        var p = Manager.platform();
        if ('android' == p && typeof jsb !== 'undefined' && jsb.reflection)
            return jsb.reflection.callStaticMethod(
                'org.cocos2dx.javascript.jni.MiscHelper',
                'InteractiveFunction',
                '(Ljava/lang/String;)Ljava/lang/String;',
                JSON.stringify(params),
            );
        'ios' == p;
    }
    static m_instance = null;
    @property(cc.JsonAsset)
    m_jsons: any;
    @property(cc.Prefab)
    m_layerPrefabs: any;
    @property(cc.SpriteFrame)
    m_imgs: any;
    @property(cc.BufferAsset)
    commonPyScript: any;
    @property(cc.AudioClip)
    clickEff: any;
    @property(cc.AudioClip)
    cancelEff: any;
}
export default Manager;
