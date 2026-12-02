import UILayer from './UILayer';
var __values =
    (this && this.__values) ||
    function (o) {
        var s = 'function' === typeof Symbol && Symbol.iterator,
            m = s && o[s],
            i = 0;
        if (m) return m.call(o);
        if (o && 'number' === typeof o.length)
            return {
                next: function () {
                    o && i >= o.length && (o = void 0);
                    return {
                        value: o && o[i++],
                        done: !o,
                    };
                },
            };
        throw new TypeError(s ? 'Object is not iterable.' : 'Symbol.iterator is not defined.');
    };
const { ccclass, property } = cc._decorator;
@ccclass
class HelpLayer extends UILayer {
    constructor() {
        super(...arguments);
    }
    onCreate() {
        var e_1, _a;
        var arys = ['bg1/button7', 'Panel_cancel'];
        try {
            for (var arys_1 = __values(arys), arys_1_1 = arys_1.next(); !arys_1_1.done; arys_1_1 = arys_1.next()) {
                var v = arys_1_1.value;
                var node = this.seekNodeByName(v);
                this.addTouchEventListener(node, (sender, type) => {
                    if (2 != type) return;
                    this.removeFromParent();
                });
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                arys_1_1 && !arys_1_1.done && (_a = arys_1.return) && _a.call(arys_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        var lab = this.seekCompByName(cc.Label, 'bg1/box1/box0/scrollview/view/content/label');
        lab.string =
            '【平均等级】\n※ 我方前3个等级最高的等级之和取平均值。\n\n【训练相关】\n※ 训练时，当人物等级 >= 平均等级时，将不增加人物经验。\n\n※ 通过训练可以将板凳武将、低级装备升级。\n\n※ 出战的武将作为进攻方，剩下的武将将作为敌对方，任意一方全部撤退结束训练。\n\n【战斗相关】\n※ 当[装备的等级 > (持有装备武将的等级 / 5) + 1] 时，不增加经验。';
    }
}
export default HelpLayer;
