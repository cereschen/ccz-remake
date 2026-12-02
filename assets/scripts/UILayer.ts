import * as EngineCfg from './EngineCfg';
import UIFrame from './UIFrame';
import Sound from './Sound';
const { ccclass, property } = cc._decorator;
@ccclass
class UILayer extends UIFrame {
    constructor() {
        super(...arguments);
    }
    addLayer(info, data, is_model) {
        void 0 === data && (data = null);
        void 0 === is_model && (is_model = false);
        return this.m_scene.addLayer(info, data, is_model);
    }
    _onRelease() {
        Sound.getInstance().stopAllEffects(false);
        super._onRelease();
    }
    removeLayer(layer) {
        this.m_scene.removeLayer(layer);
    }
    getLayer(info) {
        return this.m_scene.getLayer(info);
    }
    onBack() {
        this.cmdToast('返回键' + this.m_name);
        return true;
    }
    cancelCallback(type) {
        1 == type && this.m_manager.addCmd(this, EngineCfg.CMDS.END_GAME);
    }
    hasLayer(info) {
        return this.m_scene.hasLayer(info);
    }
    removeFromParent() {
        this.m_scene.removeLayer([this.m_id]);
    }
    _setBg(name) {
        var sp = this.seekCompByName(cc.Sprite, name);
        sp.spriteFrame = this.m_manager.m_imgs[this.m_ud.getIntegerForKey('BG_IDX', 0)];
    }
}
export default UILayer;
