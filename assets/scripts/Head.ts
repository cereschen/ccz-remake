class Head {
    constructor(id, map, halllayer, ret, x, y) {
        this._hallLayer = halllayer;
        this._id = id;
        var node = new cc.Node();
        node.parent = map;
        node.position = cc.v3(this._hallLayer.convertPos(x, y));
        node.zIndex = -node.position.y;
        node.setContentSize(cc.size(64, 80));
        node.setAnchorPoint(0, 1);
        this._node = node;
        var maskNode = new cc.Node();
        maskNode.parent = node;
        maskNode.setContentSize(cc.size(64, 80));
        var mask = maskNode.addComponent(cc.Mask);
        mask.name = 'mask';
        var face = new cc.Node();
        face.parent = maskNode;
        face.name = 'face';
        face.scale = 0.7;
        this._face = face;
        var sp = face.addComponent(cc.Sprite);
        sp.node.setContentSize(120, 120);
        sp.trim = false;
        sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = ret;
    }
    setPos(x, y) {
        this._node.position = cc.v3(this._hallLayer.convertPos(x, y));
    }
    node() {
        return this._node;
    }
    _moveDuration2() {
        this._node.zIndex = -this._node.position.y;
    }
    hide() {
        this._hallLayer.headHide(this._id);
    }
    move(x, y) {
        var pos = this._hallLayer.convertPos(x, y);
        if (this._hallLayer.isSkip()) {
            this._node.position = cc.v3(pos);
            return;
        }
        var pos2 = this._node.position;
        var d = cc.Vec2.distance(pos, cc.v2(pos2.x, pos2.y));
        var handle = this._moveDuration2.bind(this);
        this._hallLayer.pause();
        var sp = this._face.getComponent(cc.Sprite);
        this._node.runAction(
            cc.sequence(
                cc.moveTo(0.01 * d, pos),
                cc.callFunc(() => {
                    sp.unschedule(handle);
                    this._hallLayer.resume();
                }),
            ),
        );
        sp.schedule(handle, 0.01, cc.macro.REPEAT_FOREVER, 0.01);
    }
}
export default Head;
