import * as EngineCfg from './EngineCfg';
import UILayer from './UILayer';
import Instance from './Instance';
import Model from './Model';
import Hall from './Hall';
const { ccclass, property } = cc._decorator;
enum COLOR2 {
    RED = 0,
    YELLOW = 1,
    BLUE = 2,
}
@ccclass
class HallMenuLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.bgs = [];
    }
    onCreate(data) {
        this.node.zIndex = 99;
        var n = 9;
        var btn = this.seekCompByName(cc.Button, 'bg/button8');
        btn.node.active = false;
        if (data.hasOwnProperty('ambition1')) {
            for (var i = 0; i < n; i++) {
                var btn_1 = this.seekCompByName(cc.Button, 'bg/button' + i);
                btn_1.interactable = false;
            }
            var bar = this.seekNodeByName('bg/bar');
            var flags = [];
            for (var i = 0; i < 2; i++) {
                var flag_1 = this.seekNodeByName('flag' + i, bar);
                flags.push(flag_1);
            }
            var ambition1 = data.ambition1;
            var ambition2 = data.ambition2;
            var flag = flags[ambition2 < ambition1 ? 1 : 0];
            var bar2_1 = this.seekNodeByName('bar', bar);
            if (ambition2 < 16 || ambition2 > 84)
                if (ambition2 < 16) {
                    bar2_1.getComponent(cc.Sprite).spriteFrame = this.bgs[COLOR2.YELLOW];
                    bar.getComponent(cc.Sprite).spriteFrame = this.bgs[COLOR2.RED];
                } else {
                    bar2_1.getComponent(cc.Sprite).spriteFrame = this.bgs[COLOR2.BLUE];
                    bar.getComponent(cc.Sprite).spriteFrame = this.bgs[COLOR2.YELLOW];
                }
            var size = bar2_1.getContentSize();
            var w1 = (ambition1 / 100) * size.width;
            var w2_1 = (ambition2 / 100) * size.width;
            bar2_1.width = w1;
            var ary = [];
            for (var i = 0; i < 3; i++) {
                ary.push(cc.hide());
                ary.push(cc.delayTime(0.2));
                ary.push(cc.show());
                ary.push(cc.delayTime(0.2));
            }
            ary.push(
                cc.callFunc(() => {
                    cc.tween(bar2_1)
                        .to(1, {
                            width: w2_1,
                        })
                        .delay(0.3)
                        .call(() => {
                            this.removeFromParent();
                            data.func();
                        })
                        .start();
                }),
            );
            flag.runAction(cc.sequence(ary));
        } else {
            this.addTouchEventListener(this.seekNodeByName('Panel_cancel'), (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
            });
            var names = ['eventName', 'stageName'];
            for (var i = 0; i < 2; i++) this.seekCompByName(cc.Label, 'bg/bg' + i + '/label').string = data[names[i]];
            var process = this.seekNodeByName('bg/bar/bar');
            process.width = (Model.instance().ambition() / 100) * process.getContentSize().width;
            for (var i = 0; i < n; i++) {
                var btn_2 = this.seekNodeByName('bg/button' + i);
                btn_2['tag2'] = i;
                this.addTouchEventListener(btn_2, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                    var tag = sender['tag2'];
                    switch (tag) {
                        case 0:
                            this.addLayer(Instance.LAYER.MsgBox, {
                                txt: '结束游戏吗？',
                                fn: (val) => {
                                    0 == val && this.addCmd(EngineCfg.CMDS.END_GAME);
                                },
                            });
                            break;
                        case 1:
                            this.addLayer(Instance.LAYER.SaveLayer);
                            break;
                        case 2:
                            this.addLayer(Instance.LAYER.LoadGameLayer);
                            break;
                        case 3:
                            this.addLayer(Instance.LAYER.SettingLayer);
                            break;
                        case 4:
                            this.addLayer(Instance.LAYER.ForcesListLayer, {
                                ms: Model.instance().units(),
                                flag: 0,
                            });
                            break;
                        case 5:
                            this.addLayer(Instance.LAYER.PropertyLayer);
                            break;
                        case 9:
                            this.addLayer(Hall.LAYER.HelpLayer);
                            break;
                        default:
                            this.cmdToast('此功能暂未实现');
                    }
                });
            }
        }
    }
    @property(cc.SpriteFrame)
    bgs: any;
}
export default HallMenuLayer;
