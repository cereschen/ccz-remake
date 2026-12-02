import UILayer from './UILayer';
import * as Config from './Config';
import * as BattleConfg from './BattleConfg';
const { ccclass, property } = cc._decorator;
enum IMG {
    BLUE_0 = 1,
    GREEN_0 = 5,
    ORANGE_0 = 9,
    YELLOW_0 = 13,
}
@ccclass
class MiniMapLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.sfs = null;
        this.redBlock = null;
        this.weather = null;
        this._show = false;
        this._map = {};
    }
    onCreate() {
        var size = this.node.getContentSize();
        var bg = this.seekNodeByName('bg');
        var box = this.seekNodeByName('box', bg);
        box.setContentSize(size.width / 8, size.height / 8);
        this._box = box;
        this._show = 0 != this.m_ud.getIntegerForKey('MINI_MAP', 1);
        this._bg = bg;
        var btn = this.seekCompByName(cc.Button, 'btn', bg);
        this.addTouchEventListener(btn, this.click.bind(this));
        this.addEventListener('MAP_SCROLLING', (pos) => {
            this._box.position = cc.v3(-pos.x / 8, -pos.y / 8);
        });
        this.addEventListener('CHANGE_MAP', (idx) => {
            this.loadByUrl(
                (data) => {
                    if (data.err) return;
                    var map = this.seekCompByName(cc.Sprite, 'map', bg);
                    map.spriteFrame = data.ret;
                    var size2 = data.ret._originalSize;
                    this._size = cc.size(2 * size2.width, 2 * size2.height);
                    var w = 2 * size2.width + 4;
                    var h = 2 * size2.height + 4;
                    bg.setContentSize(w, h);
                    var weather = this.seekCompByName(cc.Sprite, 'bg/weather');
                    weather.node.position = cc.v3(-w / 2 + 4, -h / 2 + 4);
                    this._posShow = cc.v2((size.width - w) / 2, (size.height - h) / 2);
                    this._posHide = cc.v2((size.width + w) / 2, (size.height - h) / 2);
                    var btn = this.seekNodeByName('btn', bg);
                    var size7 = btn.getContentSize();
                    btn.position = cc.v3(-(w + size7.width) / 2, (h - size7.height) / 2);
                    bg.position = cc.v3(this._show ? this._posShow : this._posHide);
                    this.addEventListener('CHARACTER_CHANGE', this._notifyCallBack.bind(this));
                    this.dispatchEvent('MINIMAP_INIT_OVER');
                },
                'Global/texture/Smlmap/Smlmap_' + idx + '-1',
                cc.SpriteFrame,
            );
        });
        this.addEventListener('BATTLE_HIGHT_LIGHT', (data) => {
            var map = this.seekNodeByName('bg/map');
            var content = new cc.Node();
            content.parent = map;
            content.setAnchorPoint(cc.v2(0, 1));
            var x = Math.floor(data.x / 8);
            var y = Math.floor(data.y / 8);
            content.position = cc.v3(x, y);
            content.setContentSize(Math.floor(data.w / 8), Math.floor(data.h / 8));
            var sp = content.addComponent(cc.Sprite);
            sp.type = cc.Sprite.Type.SLICED;
            sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = this.redBlock;
            var ary = [];
            for (var i = 0; i < 4; i++) {
                ary.push(cc.delayTime(0.3));
                ary.push(cc.hide());
                ary.push(cc.delayTime(0.3));
                ary.push(cc.show());
            }
            ary.push(
                cc.callFunc(function (sender) {
                    sender.destroy();
                }),
            );
            content.runAction(cc.sequence(ary));
        });
        this.addEventListener('WEATHER_CHANGE', (weather) => {
            var w = this.seekCompByName(cc.Sprite, 'bg/weather');
            w.spriteFrame = this.weather.getSpriteFrame('weather_' + weather);
        });
    }
    _notifyCallBack(data) {
        var c = data.c;
        if (data.flag & BattleConfg.NOTIFY_CHANGE_FLAG.VISIBLE)
            do {
                var visible = c.visible();
                var key = String(c.unit().id());
                if (visible) {
                    if (this._map.hasOwnProperty(key)) break;
                    var node = new cc.Node();
                    node.parent = this._bg;
                    node.setContentSize(10, 10);
                    node.setAnchorPoint(0, 1);
                    var sp = node.addComponent(cc.Sprite);
                    sp.trim = false;
                    sp.sizeMode = cc.Sprite.SizeMode.TRIMMED;
                    sp.type = cc.Sprite.Type.SIMPLE;
                    this._ref(node, c);
                    this._map[key] = node;
                    this._move(c);
                } else {
                    if (!this._map.hasOwnProperty(key)) break;
                    var node = this._map[key];
                    node.destroy();
                    delete this._map[key];
                }
            } while (false);
        if (data.flag & BattleConfg.NOTIFY_CHANGE_FLAG.POS)
            do {
                if (!c.visible()) break;
                var curPos = c.pos();
                if (data.hasOwnProperty('old_pos')) {
                    var p = data.old_pos;
                    if (curPos.x == p.x && curPos.y == p.y) break;
                }
                this._move(c);
            } while (false);
        data.flag & BattleConfg.NOTIFY_CHANGE_FLAG.MOVE && this._move(c, data.pos);
        if (data.flag & (BattleConfg.NOTIFY_CHANGE_FLAG.ACTION | BattleConfg.NOTIFY_CHANGE_FLAG.CTRL))
            do {
                if (!c.visible()) break;
                var key = String(c.unit().id());
                if (!this._map.hasOwnProperty(key)) break;
                var node = this._map[key];
                this._ref(node, c);
            } while (false);
    }
    _move(c, p2) {
        void 0 === p2 && (p2 = void 0);
        do {
            if (!c.visible()) break;
            var key = String(c.unit().id());
            if (!this._map.hasOwnProperty(key)) break;
            var node = this._map[key];
            p2 || (p2 = c.pos());
            node.setPosition(12 * p2.x - this._size.width / 2, this._size.height / 2 - 12 * p2.y);
        } while (false);
    }
    click(sender, type) {
        if (2 != type) return;
        this._bg.stopAllActions();
        this._bg.runAction(
            cc.moveTo(0.6, this._show ? this._posHide : this._posShow).easing(cc.easeQuarticActionOut()),
        );
        this._show = !this._show;
    }
    _ref(node, c) {
        var sp = node.getComponent(cc.Sprite);
        var action = c.isAction() ? 1 : 0;
        var idx;
        do {
            switch (c.type()) {
                case Config.UNIT_TYPE.MINE:
                    idx = IMG.BLUE_0;
                    break;
                case Config.UNIT_TYPE.FRIEND:
                    idx = IMG.GREEN_0;
                    break;
                default:
                    idx = c.unit().isFamous() ? IMG.YELLOW_0 : IMG.ORANGE_0;
            }
            if (action) {
                idx += action;
                break;
            }
            if (c.isMeihuo()) {
                idx += 3;
                break;
            }
            if (c.control()) {
                idx += 2;
                break;
            }
        } while (false);
        sp.spriteFrame = this.sfs.getSpriteFrame('img' + idx);
    }
    @property(cc.SpriteAtlas)
    sfs: any;
    @property(cc.SpriteFrame)
    redBlock: any;
    @property(cc.SpriteAtlas)
    weather: any;
}
export default MiniMapLayer;
