import * as EngineCfg from './EngineCfg';
import UIScene from './UIScene';
import Sound from './Sound';
import UserDefault from './UserDefault';
import * as Config from './Config';
import Instance from './Instance';
import Model from './Model';
const { ccclass, property } = cc._decorator;
@ccclass
class Login extends UIScene {
    constructor() {
        super(...arguments);
        this.startItemLayer = null;
    }
    onCreate(data) {
        Model.destoryInstance();
        var bg = this.seekNodeByName('bg');
        this.addTouchEventListener(bg, (sender, type) => {
            if (2 != type) return;
            if (this.hasLayer(Login.LAYER.StartItemLayer)) {
                var layer = this.getLayer(Login.LAYER.StartItemLayer);
                layer.node.active = true;
            }
        });
        this.addLayer(Login.LAYER.StartItemLayer);
        this.addEventListener('START_ITEM_CHOICE', (tag) => {
            switch (tag) {
                case 0:
                    this.nextFrameExec(() => {
                        this.replaceScene(Config.STAGE.HALL_SCENE);
                    });
                    break;
                case 1:
                    this.addLayer(Instance.LAYER.LoadGameLayer);
                    break;
                case 2:
                    this.addLayer(Instance.LAYER.SettingLayer);
                    break;
                case 3:
                    this.addLayer(Instance.LAYER.MsgBox, {
                        txt: '结束游戏吗？',
                        fn: (val) => {
                            0 == val && this.addCmd(EngineCfg.CMDS.END_GAME);
                        },
                    });
            }
        });
        var flag = UserDefault.getInstance().getIntegerForKey('ENDING', 0);
        for (var i = 0; i < 3; i++) {
            var node = this.seekNodeByName('Logo' + i);
            flag & (1 << i) || (node.active = false);
        }
        this.playBGSound();
        this.seekCompByName(cc.Label, 'label').string = 'v:' + this.getMeta('versionName', '1.0.0');
    }
    playBGSound() {
        var url = 'Global/SoundTrk/18-AudioTrack 18';
        this.loadByUrl(
            function (data) {
                if (data.err) return;
                Sound.getInstance().PlayBgSound(data.ret);
            },
            url,
            cc.AudioClip,
        );
    }
    getResource(path) {
        if (path == Login.LAYER.StartItemLayer[1]) return this.startItemLayer;
    }
    static LAYER = {
        UpdateLayer: [2, 'scene/Login/UpdateLayer'],
        StartItemLayer: [5, 'Login/scene/StartItemLayer'],
    };
    @property(cc.Prefab)
    startItemLayer: any;
}
export default Login;
