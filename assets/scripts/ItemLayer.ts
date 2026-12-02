import UILayer from './UILayer';
import * as Config from './Config';
import Model from './Model';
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
class ItemLayer extends UILayer {
    constructor() {
        super(...arguments);
        this.item = [];
    }
    onCreate(item) {
        var e_1, _a, e_2, _b;
        this._setBg('bg1');
        this.addTouchEventListener(this.seekNodeByName('Panel_cancel'), this._onCloseClick.bind(this));
        var bg = this.seekNodeByName('bg1');
        this.addTouchEventListener(this.seekNodeByName('button', bg), this._onCloseClick.bind(this));
        var ary1 = [
            'label0',
            'label1',
            'bg0/label0',
            'bg0/label1',
            'bg1/scrollview/view/content/label',
            'bg2/scrollview/view/content/label',
        ];
        var lv = item.category() <= Config.ITEM_CATEGORY.AUXILIARY ? String(item.lv()) : '---';
        var skillTxt = '';
        var iaa = item.intro_add_attr();
        iaa && (skillTxt += iaa);
        var intro_skills = item.intro_skills();
        if (intro_skills) {
            intro_skills = intro_skills.replace(/\$\{temp\}/g, '0');
            skillTxt.length > 0 && (skillTxt += '\n\n');
            skillTxt += intro_skills;
        }
        skillTxt += '\n\n<条件>:\n' + item.intro_skill();
        var ary2 = [
            item.name(),
            lv,
            item.name_property(),
            -1 == item.price() ? '---' : item.price(),
            skillTxt,
            item.intro(),
        ];
        var i = 0;
        try {
            for (var ary1_1 = __values(ary1), ary1_1_1 = ary1_1.next(); !ary1_1_1.done; ary1_1_1 = ary1_1.next()) {
                var k = ary1_1_1.value;
                this.seekCompByName(cc.Label, k, bg).string = String(ary2[i++]);
            }
        } catch (e_1_1) {
            e_1 = {
                error: e_1_1,
            };
        } finally {
            try {
                ary1_1_1 && !ary1_1_1.done && (_a = ary1_1.return) && _a.call(ary1_1);
            } finally {
                if (e_1) throw e_1.error;
            }
        }
        var cat = item.category();
        if (cat <= Config.ITEM_CATEGORY.AUXILIARY) {
            var EXP_LIMIT = Model.EXP_LIMIT;
            var exp = item.exp();
            this.seekCompByName(cc.ProgressBar, 'bar', bg).progress = exp / EXP_LIMIT;
            var lab = this.seekCompByName(cc.Label, 'bar/label1', bg);
            var b = exp == EXP_LIMIT;
            lab.string = b ? 'MAX' : exp + '/' + EXP_LIMIT;
            b && (lab.node.color = cc.color(0, 0, 192));
        } else {
            var names = ['label_1', 'label_2', 'bar', 'label1'];
            try {
                for (
                    var names_1 = __values(names), names_1_1 = names_1.next();
                    !names_1_1.done;
                    names_1_1 = names_1.next()
                ) {
                    var name = names_1_1.value;
                    this.seekNodeByName(name, bg).active = false;
                }
            } catch (e_2_1) {
                e_2 = {
                    error: e_2_1,
                };
            } finally {
                try {
                    names_1_1 && !names_1_1.done && (_b = names_1.return) && _b.call(names_1);
                } finally {
                    if (e_2) throw e_2.error;
                }
            }
        }
        this.loadByUrl(
            (data) => {
                if (data.err) return;
                this.seekCompByName(cc.Sprite, 'bg4/icon', bg).spriteFrame = data.ret;
            },
            'Global/texture/Item/' + item.icon() + '-1',
            cc.SpriteFrame,
        );
        var infos = item.canEquipArmClass();
        var c1 = cc.color(0, 0, 0);
        var c2 = cc.color(80, 80, 80);
        var arys2 = Model.instance().allArmExData();
        var count = Math.floor((arys2.length + 2) / 3);
        var nameKey = String(Config.ARM_ATTR_NAME.FORCES_NAME);
        for (var y = 0; y < count; y++) {
            var itemx = void 0;
            if (y < 2) itemx = this.item[y];
            else {
                itemx = cc.instantiate(this.item[y % 2]);
                itemx.parent = this.item[0].parent;
            }
            for (var x = 0; x < 3; x++) {
                var j = 3 * y + x;
                var label = this.seekCompByName(cc.Label, 'label' + x, itemx);
                if (j < arys2.length) {
                    var arm = arys2[j];
                    var have = false;
                    if (infos) {
                        have = infos.has(j);
                        have || (have = infos.has(-1));
                    }
                    label.node.color = have ? c1 : c2;
                    label.string = arm[nameKey];
                } else label.string = '';
            }
        }
    }
    _onCloseClick(sender, type) {
        if (2 != type) return;
        this.removeFromParent();
    }
    @property(cc.Node)
    item: any;
}
export default ItemLayer;
