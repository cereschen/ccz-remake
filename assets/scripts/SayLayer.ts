import Battle from './Battle';
import UILayer from './UILayer';
import Unit from './Unit';
import Model from './Model';
import * as BattleConfg from './BattleConfg';
import * as Config from './Config';
const { ccclass, property } = cc._decorator;
@ccclass
class SayLayer extends UILayer {
    constructor() {
        super(...arguments);
        this._index = 0;
    }
    onCreate(data) {
        var flag = BattleConfg.SAY_FLAG.CAN_CLOSE | BattleConfg.SAY_FLAG.ARROW;
        data.hasOwnProperty('flag') && (flag = data.flag);
        this._flag = flag;
        this._autoClose = 0 == this.m_ud.getIntegerForKey('MSGBOX_AUTO_CLOSE', 1);
        var txt = data.txt;
        this._callback = data.fn;
        var bgs = [];
        for (var i = 0; i < 3; i++) {
            var bg = this.seekNodeByName('bg' + i);
            bg.active = false;
            bgs.push(bg);
        }
        var idx;
        idx = flag & BattleConfg.SAY_FLAG.ARROW ? 0 : flag & BattleConfg.SAY_FLAG.CENTER ? 1 : 2;
        this._bg = bgs[idx];
        this._bg.active = true;
        this._strings = txt.split('\n');
        this._maxCount = this._strings.length;
        this._next();
        var Panel_cancel = this.seekNodeByName('Panel_cancel');
        flag & BattleConfg.SAY_FLAG.CAN_CLOSE
            ? this.addTouchEventListener(Panel_cancel, (sender, type) => {
                  if (2 != type) return;
                  do {
                      if (this._handle) {
                          this._curLab.string += this._nextString;
                          this.unschedule(this._handle);
                          this._handle = void 0;
                          this._enabledAutoClose();
                          break;
                      }
                      this._disAutoClose();
                      this._next();
                  } while (false);
              })
            : (this._autoClose = true);
    }
    _disAutoClose() {
        do {
            if (!this._handleOver) break;
            this.unschedule(this._handleOver);
            this._handleOver = null;
        } while (false);
    }
    _enabledAutoClose() {
        if (!this._autoClose) return;
        var t = 0.5 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
        this.scheduleOnce(
            (this._handleOver = () => {
                this._next();
            }),
            t,
        );
    }
    _next() {
        var first = true;
        this._nextString = void 0;
        while (true) {
            if (this._index >= this._maxCount) {
                if (first) {
                    this.dispatchEvent('HIDE_SAY', null, true);
                    1 & this._flag && this.removeFromParent();
                    this._callback();
                }
                break;
            }
            var name = this._strings[this._index];
            if ('&' == name.charAt(0)) {
                if (!first) break;
                first = false;
                this._index++;
                do {
                    name = name.substring(1);
                    var id = Number(name);
                    var fl = this.getLayer(Battle.LAYER.BattleLayer);
                    var c = fl.unit(id);
                    if (this._flag & BattleConfg.SAY_FLAG.CENTER) {
                        c && c.visible() && this.dispatchEvent('SHOW_SAY', c, true);
                        this.seekCompByName(cc.Label, 'label', this._bg).string = Unit.unitName(id);
                    } else {
                        if (!c || !c.visible()) {
                            this.dispatchEvent('HIDE_SAY', null, true);
                            this.removeFromParent();
                            this._callback();
                            return;
                        }
                        this._flag & BattleConfg.SAY_FLAG.ARROW && this._resetPos(fl, c);
                        this.seekCompByName(cc.Label, 'label', this._bg).string = c.unit().name();
                        this.dispatchEvent('SHOW_SAY', c, true);
                    }
                    var lab = this.seekCompByName(cc.Label, 'bg2/label', this._bg);
                    lab.string = '';
                    this._curLab = lab;
                    this._nextString = this._strings[this._index++];
                    this._line = 1;
                    var url = 'Global/texture/Head/' + Model.instance().unitData(id, Config.UNIT_ATTR_NAME.FACE);
                    this.loadByUrl(
                        (data) => {
                            if (data.err) return;
                            var face = this.seekCompByName(cc.Sprite, 'face', this._bg);
                            face.spriteFrame = data.ret;
                        },
                        url,
                        cc.SpriteFrame,
                    );
                } while (false);
            } else {
                var str = void 0;
                if (this._line < 3) str = this._nextString + '\n';
                else {
                    this._curLab.string = '';
                    str = '';
                    this._line = 0;
                }
                this._nextString = str + this._strings[this._index++];
                this._line++;
            }
            first = false;
            if (this._line % 3 == 0) break;
        }
        if (this._nextString) {
            var t = 0.02 * (2 - this.m_ud.getIntegerForKey('MSG_SPEED', 1) + 1);
            this.schedule(
                (this._handle = () => {
                    this._curLab.string += this._nextString.substring(0, 1);
                    this._nextString = this._nextString.substring(1);
                    if (0 == this._nextString.length) {
                        this.unschedule(this._handle);
                        this._handle = null;
                        this._enabledAutoClose();
                    }
                }),
                t,
                cc.macro.REPEAT_FOREVER,
            );
        }
    }
    _resetPos(fl, unit) {
        fl.centerUnit(unit);
        var p = this.convertToWorldSpaceAR(unit.node());
        var p1 = this._bg.position;
        var size = this._bg.getContentSize();
        var halfH = size.height / 2;
        p1.x = 0;
        var n32 = p.y < 0 ? 1 : -1;
        p1.y = p.y + (halfH + 48 + 32) * n32;
        this._bg.position = cc.v3(p1);
    }
}
export default SayLayer;
