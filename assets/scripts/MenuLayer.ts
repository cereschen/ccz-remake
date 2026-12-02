import * as EngineCfg from './EngineCfg';
import UILayer from './UILayer';
import * as Config from './Config';
import Instance from './Instance';
import Model from './Model';
import * as BattleConfg from './BattleConfg';
const { ccclass, property } = cc._decorator;
enum _BTN_IDX {
    JSYX = 0,
    CD = 1,
    DD = 2,
    XTSZ = 3,
    WJYL = 4,
    DJYL = 5,
    DX = 6,
    BW = 7,
    HHJS = 8,
    SLTJ = 9,
    XDT = 10,
    JSWCZBD = 11,
    BJ = 12,
    MAX = 13,
}
@ccclass
class MenuLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._count = 0;
    }
    onCreate(data) {
        this._create_weather(data.weather);
        var bar = this.seekCompByName(cc.ProgressBar, 'bg/progressBar');
        data.round = Math.min(data.round, data.max_round);
        bar.progress = data.round / data.max_round;
        this.seekCompByName(cc.Label, 'label0', bar.node).string = data.round + ' / ' + data.max_round;
        var msg = Model.instance().stageName();
        this.seekCompByName(cc.Label, 'bg/bg0/label').string = msg;
        if (data.hasOwnProperty('switch_weather')) {
            for (var i = 0; i < _BTN_IDX.MAX; i++) {
                var btn = this.seekCompByName(cc.Button, 'bg/contain/button' + i);
                btn.interactable = false;
            }
            this._create_weather(data.switch_weather);
            this.node.on('createWeatherOver', () => {
                this.playSoundEffect(Config.SOUND_INDEX.WEATHER_CHANGE);
                this._count++;
                if (2 == this._count) {
                    var node1 = this.seekNodeByName('bg/box2/node' + data.weather);
                    var node2 = this.seekNodeByName('bg/box2/node' + data.switch_weather);
                    node1.opacity = 255;
                    node2.opacity = 0;
                    node1.runAction(cc.fadeOut(2));
                    node2.runAction(cc.fadeIn(2));
                    this.node.runAction(
                        cc.sequence(
                            cc.delayTime(1),
                            cc.callFunc(() => {
                                var name;
                                switch (data.switch_weather) {
                                    case BattleConfg.WEATHER.QING:
                                        name = Config.SOUND_INDEX.QING;
                                        break;
                                    case BattleConfg.WEATHER.YIN:
                                        name = Config.SOUND_INDEX.YIN;
                                        break;
                                    case BattleConfg.WEATHER.FENG:
                                        name = Config.SOUND_INDEX.YU;
                                        break;
                                    case BattleConfg.WEATHER.HAO_YU:
                                        name = Config.SOUND_INDEX.HAOYU;
                                        break;
                                    case BattleConfg.WEATHER.XUE:
                                        name = Config.SOUND_INDEX.XUE;
                                }
                                name && this.playSoundEffect(name);
                            }),
                            cc.delayTime(2),
                            cc.callFunc(() => {
                                this.removeFromParent();
                                data.fn();
                            }),
                        ),
                    );
                }
            });
        } else {
            var Panel_cancel = this.seekCompByName(cc.Button, 'Panel_cancel');
            this.addTouchEventListener(Panel_cancel, (sender, type) => {
                if (2 != type) return;
                this.removeFromParent();
            });
            for (var i = 0; i < _BTN_IDX.MAX; i++) {
                var btn = this.seekCompByName(cc.Button, 'bg/contain/button' + i);
                btn.node['tag2'] = i;
                this.addTouchEventListener(btn, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                    var tag = sender.node['tag2'];
                    switch (tag) {
                        case _BTN_IDX.JSYX:
                            this.addLayer(Instance.LAYER.MsgBox, {
                                txt: '结束游戏吗？',
                                fn: (val) => {
                                    0 == val && this.addCmd(EngineCfg.CMDS.END_GAME);
                                },
                            });
                            break;
                        case _BTN_IDX.CD:
                            this.addLayer(Instance.LAYER.SaveLayer);
                            break;
                        case _BTN_IDX.DD:
                            this.addLayer(Instance.LAYER.LoadGameLayer);
                            break;
                        case _BTN_IDX.XTSZ:
                            this.addLayer(Instance.LAYER.SettingLayer);
                            break;
                        case _BTN_IDX.WJYL:
                            this.dispatchEvent('SHOW_CHARACTER_LIST');
                            break;
                        case _BTN_IDX.DJYL:
                            this.addLayer(Instance.LAYER.PropertyLayer);
                            break;
                        case _BTN_IDX.HHJS:
                            this.dispatchEvent('END_ROUND');
                            break;
                        case _BTN_IDX.SLTJ:
                            this.dispatchEvent('WIN_CONDITION');
                            break;
                        case _BTN_IDX.XDT:
                            break;
                        case _BTN_IDX.JSWCZBD:
                            this.dispatchEvent('NOACTION_INDEX');
                            break;
                        default:
                            this.cmdToast('此功能未实现');
                    }
                });
            }
        }
    }
    _create_weather(weather) {
        var idx = 1;
        var speed = 6;
        switch (weather) {
            case BattleConfg.WEATHER.FENG:
                idx = 3;
                break;
            case BattleConfg.WEATHER.HAO_YU:
                idx = 4;
                break;
            case BattleConfg.WEATHER.QING:
                idx = 1;
                break;
            case BattleConfg.WEATHER.XUE:
                idx = 5;
                break;
            case BattleConfg.WEATHER.YIN:
                idx = 2;
        }
        var url = 'Global/texture/Weather/Weather_' + idx + '-1';
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                var node2 = new cc.Node();
                node2.name = 'node' + weather;
                var box2 = this.seekNodeByName('bg/box2');
                node2.parent = box2;
                node2.scale = 2;
                node2.addComponent(cc.Sprite);
                var frames = [];
                var t1 = data.ret;
                var w = t1.width;
                var h = Math.floor(t1.height / 4);
                for (var i = 0; i < 4; i++) frames.push(new cc.SpriteFrame(t1, cc.rect(0, i * h, w, h)));
                var clip = cc.AnimationClip.createWithSpriteFrames(frames, speed);
                clip.name = 'anime';
                clip.wrapMode = cc.WrapMode.Loop;
                var animation = node2.addComponent(cc.Animation);
                animation.addClip(clip);
                animation.play('anime');
                this.node.emit('createWeatherOver');
            },
            url,
            cc.Texture2D,
        );
    }
}
export default MenuLayer;
