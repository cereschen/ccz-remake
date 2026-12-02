import * as EngineCfg from './EngineCfg';
import UIScene from './UIScene';
import * as Config from './Config';
import Instance from './Instance';
const { ccclass, property } = cc._decorator;
@ccclass
class Lose extends UIScene {
    constructor() {
        super(...arguments);
    }
    onCreate(func) {
        this.playSoundEffect(Config.SOUND_INDEX.LOSE);
        this.scheduleOnce(() => {
            this.addLayer(Instance.LAYER.MsgBox, {
                fn: (v) => {
                    0 == v ? this.replaceScene(Config.STAGE.LOGIN_SCENE) : this.addCmd(EngineCfg.CMDS.END_GAME);
                },
                txt: '再玩一次吗？',
            });
        }, 3);
    }
}
export default Lose;
