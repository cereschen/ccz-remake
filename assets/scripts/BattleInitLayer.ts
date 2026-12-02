import UILayer from './UILayer';
import Sound from './Sound';
import * as Config from './Config';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class BattleInitLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._flag = 0;
    }
    onCreate(flag) {
        this._flag = flag;
        this._ref();
        this.playSoundEffect(Config.SOUND_INDEX.INIT_BATTLE);
        this.addEventListener('STAGE_NAME_CHANGE', this._ref.bind(this));
        this.dispatchEventOnce('BATTLE_INIT_START');
        this.node.zIndex = 1;
    }
    releaseSelf() {
        Sound.getInstance().stopAllEffects(true);
    }
    _ref() {
        var label = this.seekCompByName(cc.Label, 'bg/label');
        label.string = 1 & this._flag ? '训练' : Model.instance().battleName();
    }
}
export default BattleInitLayer;
