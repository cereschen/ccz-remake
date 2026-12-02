import UILayer from './UILayer';
import * as Config from './Config';
import Instance from './Instance';
import Item from './Item';
import Model from './Model';
import Unit from './Unit';
const { ccclass, property } = cc._decorator;
@ccclass
class StageLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._menuVisible = false;
        this._sceneIndex = 0;
        this._isEnd = false;
        this._skip = false;
        this._isDraw = false;
    }
    sceneIndex() {
        return this._sceneIndex;
    }
    incSceneIdx() {
        this._sceneIndex++;
    }
    save(data) {
        data.menuVisible = this._menuVisible;
        data.sceneIndex = this._sceneIndex;
        data.soundIdx = this._soundIdx;
    }
    end() {
        this._isEnd = true;
    }
    isEnd() {
        return this._isEnd;
    }
    draw() {}
    say(txt) {}
    choice(txt, id) {}
    loadGame(data) {
        this._menuVisible = data.menuVisible;
        this._sceneIndex = data.sceneIndex;
        this._soundIdx = data.soundIdx;
    }
    onCreate(data) {
        this._model = Model.instance();
    }
    loadBinFile(name, helper) {
        this.loadByUrl(
            function (data) {
                if (data.err) return;
                helper.next(data.ret);
            },
            name,
            cc.BufferAsset,
        );
    }
    menuVisible() {
        return this._menuVisible;
    }
    setMenuVisible(val) {
        if (this._menuVisible == val) return;
        this._menuVisible = val;
        this.dispatchEvent('CHANGE_MENU_STATE', val);
    }
    setPyManager(manager) {
        manager.add_var('model', Model.instance());
        manager.add_var('itemStore', Model.instance().itemStore());
        manager.add_var('vars', Model.instance().vars);
        manager.add_var('gvars', Model.instance().gvars);
        manager.add_var('Item', Item);
        manager.add_var('Unit', Unit);
        manager.add_var('Math', Math);
    }
    delItem(manager) {
        var params = manager.params();
        var id = params[0];
        var bags = Model.instance().itemStore();
        bags.delById(id);
    }
    setStageName(v) {
        Model.instance().setStageName(v);
        if (this._skip || !this._isDraw) return;
        this.pause();
        this.info2(v, this.resume.bind(this));
    }
    setEventName(v) {
        Model.instance().setEventName(v);
        if (this._skip || !this._isDraw) return;
        this.pause();
        this.info2(v, this.resume.bind(this));
    }
    isDraw() {
        return this._isDraw;
    }
    isSkip() {
        return this._skip;
    }
    setScriptInfo(info) {
        this._script = info;
    }
    scriptInfo() {
        return this._script;
    }
    pause() {
        this._script.pause();
    }
    resume() {
        this._script.resume();
    }
    scriptPush(v) {
        this._script.push(v);
    }
    jumpScene(manager) {
        var params = manager.params();
        var scriptIdx = params[0] + 1;
        Model.instance().setStage(scriptIdx);
        manager.destory();
        this.replaceScene(scriptIdx % 2 == 0 ? Config.STAGE.HALL_SCENE : Config.STAGE.BATTLE_SCENE);
    }
    endScene() {}
    bgSound(idx) {
        this._soundIdx = idx;
        if (this._skip) return;
        this.playBackgroundSound(idx);
    }
    delay(delay) {
        if (this._skip) return;
        this.pause();
        this.scheduleOnce(this.resume.bind(this), 0.1 * delay);
    }
    effectSound(idx, count) {
        if (this._skip && 0 != count) return;
        this.playSoundEffect(idx, count);
    }
    info(txt, delay) {
        void 0 === delay && (delay = 1);
        if (this._skip) return;
        this._script.pause();
        this.info2(
            txt,
            () => {
                this._script.resume();
            },
            delay,
        );
    }
    info2(txt, func, delay) {
        void 0 === func && (func = void 0);
        void 0 === delay && (delay = 1);
        this.addLayer(Instance.LAYER.InfoLayer, {
            txt: txt,
            delay: delay,
            func: func,
        });
    }
}
export default StageLayer;
