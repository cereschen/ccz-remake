import UserDefault from './UserDefault';
import MsgBox from './MsgBox';
const { ccclass, property } = cc._decorator;
@ccclass
class MsgBox4 extends MsgBox {
    constructor() {
        super(...arguments);
    }
    onCreate(data) {
        super.onCreate(data);
        this.tuoguan = this.seekCompByName(cc.Toggle, 'bg0/tuoguan');
        var flag = UserDefault.getInstance().getIntegerForKey('TUOGUAN', 0);
        1 == flag ? this.tuoguan.check() : this.tuoguan.uncheck();
    }
    _callback(sender, type) {
        if (2 != type) return;
        var tag = sender['tag2'];
        UserDefault.getInstance().setIntegerForKey('TUOGUAN', this.tuoguan.isChecked ? 1 : 0);
        this.tuoguan.isChecked && (tag |= 2);
        this._fn && this._fn(tag);
        this.removeFromParent();
    }
}
export default MsgBox4;
