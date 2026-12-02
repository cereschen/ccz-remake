import * as Manager from './Manager';
import UIFrame from './UIFrame';
import * as HallCfg from './HallCfg';
class HallUnit {
    constructor(map, name, id, pos, res, halllayer) {
        this._name = name;
        this._id = id;
        this._hallLayer = halllayer;
        var node2 = new cc.Node();
        this._node = node2;
        node2.parent = map;
        node2.setContentSize(cc.size(48, 64));
        this.setSrcPos(pos);
        var node = new cc.Node();
        this._nodeA = node;
        node.parent = node2;
        node.setContentSize(cc.size(48, 64));
        node.setAnchorPoint(0.5, 0.2);
        var size = 12352;
        UIFrame.CreateAnime(node, this._hallLayer.RRAnime, res, [size, size], 0, 5);
        Manager.default.getInstance().dispatchEvent('UNIT_POS', {
            unit: this,
        });
    }
    save(data) {
        data.push(this.id());
        data.push(this._x);
        data.push(this._y);
        data.push(this.dir());
        data.push(this.action());
    }
    YPos() {
        return this._node.position.y;
    }
    dir() {
        return this._dir;
    }
    action() {
        return this._action;
    }
    node() {
        return this._node;
    }
    showQiPao(b) {
        var scene = Manager.getManager().getCurScene();
        if (b) {
            if (this._qipao) return;
            var node = new cc.Node();
            this._qipao = node;
            node.parent = this._node;
            node.position = cc.v3(24, 60, 0);
            var sp2 = node.addComponent(cc.Sprite);
            sp2.spriteFrame = scene.qipao;
        } else if (this._qipao) {
            this._qipao.destroy();
            this._qipao = null;
        }
    }
    name() {
        return this._name;
    }
    setAction(action, dir, loop) {
        void 0 === dir && (dir = -1);
        void 0 === loop && (loop = false);
        action == HallCfg.RMAPOBJ_ACTION.DEF && (action = this._action || 0);
        -1 == dir && (dir = this._dir || 0);
        if (action == this._action && dir == this._dir) return;
        this._dir = dir;
        this._action = action;
        var anime = this._nodeA.getComponent(cc.Animation);
        var name = 'anime' + action + '_' + dir;
        var state = anime.play(name);
        state.wrapMode = loop ? cc.WrapMode.Loop : cc.WrapMode.Normal;
    }
    id() {
        return this._id;
    }
    setSrcPos(p) {
        if (this._x == p.x && this._y == p.y) return;
        this._x = p.x;
        this._y = p.y;
        this._node.zIndex = p.y;
        this._node.position = cc.v3(this._hallLayer.countPos(p.x, p.y));
    }
    x() {
        return this._x;
    }
    y() {
        return this._y;
    }
    move(x, y, dir) {
        this._move1(x, y, dir, () => {
            this._hallLayer.resume();
        }) && this._hallLayer.pause();
    }
    _move1(x, y, dir, func) {
        var ret = false;
        do {
            if (!this._hallLayer.isDraw() || this._hallLayer.isSkip()) {
                this.setSrcPos(cc.v2(x, y));
                this.setAction(HallCfg.RMAPOBJ_ACTION.MOVE_0, dir);
                break;
            }
            var list = this._hallLayer.AStar(this, x, y);
            if (!list) break;
            this._move2(list, () => {
                this.setAction(HallCfg.RMAPOBJ_ACTION.PU_TONG, dir);
                func();
            });
            ret = true;
        } while (false);
        return ret;
    }
    _move2(list, func) {
        var cur = list[0];
        var size = list.length;
        var dir = -1;
        var dis = 0;
        var time = 0.04;
        var ary = [];
        var _loop_1 = (i) => {
            var p = list[i];
            var dir2;
            dir2 = p.x == cur.x ? (p.y > cur.y ? 2 : 0) : p.x > cur.x ? 1 : 3;
            if (dir == dir2) dis++;
            else {
                -1 != dir && ary.push(cc.moveTo(dis * time, this_1._hallLayer.countPos(p.x, p.y)));
                ary.push(
                    cc.callFunc(() => {
                        this.setAction(HallCfg.RMAPOBJ_ACTION.MOVE, dir2, true);
                    }),
                );
                dir = dir2;
                dis = 1;
            }
            cur = p;
        };
        var this_1 = this;
        for (var i = 1; i < size; i++) _loop_1(i);
        ary.push(
            cc.callFunc((sender) => {
                this.setAction(HallCfg.RMAPOBJ_ACTION.MOVE, dir, true);
            }),
        );
        ary.push(cc.moveTo(dis * time, this._hallLayer.countPos(cur.x, cur.y)));
        var handle = this._moveDuring.bind(this);
        var anime = this._nodeA.getComponent(cc.Animation);
        anime.schedule(handle, time, cc.macro.REPEAT_FOREVER, time);
        ary.push(
            cc.callFunc(() => {
                this._x = cur.x;
                this._y = cur.y;
                anime.unschedule(handle);
                func && func();
            }),
        );
        this._node.runAction(cc.sequence(ary));
    }
    _moveDuring() {
        this._node.zIndex = -this._node.position.y;
    }
    hide() {
        this._hallLayer.hideUnit(this._id);
    }
}
export default HallUnit;
