import UIFrame from './UIFrame';
const { ccclass, property } = cc._decorator;
@ccclass
class Unit2 {
    constructor() {}
    _reset() {
        var node = this._node;
        var p = node.parent.position;
        p.x += 4 * node.position.x * (node.parent.scaleX < 0 ? -1 : 1);
        node.parent.position = p;
        node.position = cc.v3(0, 0);
        node.parent.scaleX *= node.scaleX < 0 ? -1 : 1;
        node.scaleX = 1;
    }
    static createWithInfo(layer, parent, c, res) {
        var char = new Unit2();
        var node = new cc.Node();
        node.parent = parent;
        char._node = node;
        node.position = cc.v3(0, 0);
        var size = 12336;
        var anime = UIFrame.CreateAnime(node, layer.unitAnime, res, [16448, size, size], 1);
        anime['__cb1'] = function (name) {
            'yidong' == name && (name = c.moveSound());
            name > 300 ? layer.playBackgroundSound(name - 300) : layer.playSoundEffect(name);
        };
        anime['__cb2'] = function (val) {
            do {
                var sp3 = node.getComponent(cc.Sprite);
                if (val >= 200) {
                    sp3.setMaterial(0, layer.gray);
                    break;
                }
                if (val >= 100) {
                    sp3.setMaterial(0, layer.highLight);
                    val -= 100;
                } else if (0 == val) {
                    sp3.setMaterial(0, layer.def);
                    break;
                }
                sp3.getMaterial(0).setProperty('u_value', val / 10);
            } while (false);
        };
        return char;
    }
    node() {
        return this._node;
    }
    setActionDir(action, func) {
        void 0 === func && (func = null);
        this._action = action;
        var name = 'anime' + this._action;
        var anime = this._node.getComponent(cc.Animation);
        this._reset();
        anime.play(name);
        func &&
            anime.once('finished', function () {
                func();
            });
    }
    getArmature() {
        return this._node.getComponent(cc.Animation);
    }
}
export default Unit2;
